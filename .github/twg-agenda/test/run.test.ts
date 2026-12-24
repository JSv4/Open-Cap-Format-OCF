import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { run } from "../src/run.ts";
import {
  changedFile,
  claudeMessage,
  claudeSummary,
  startFakeClaude,
  startFakeGitHub,
  type FakeIssue,
  type FakeServer,
} from "./fakes.ts";

const AGENDA_MONDAY = new Date("2027-01-04T14:17:00Z");
const OFF_MONDAY = new Date("2027-01-11T14:17:00Z");

const ISSUES: FakeIssue[] = [
  {
    number: 10,
    title: "Add SAFE conversion caps",
    labels: ["TWG:Vote", "enhancement"],
    state: "open",
    isPullRequest: true,
    body: "Adds an optional cap.",
    files: [changedFile()],
  },
  {
    number: 11,
    title: "Tagged issue, not a pull request",
    labels: ["TWG:Vote"],
    state: "open",
    isPullRequest: false,
  },
  {
    number: 12,
    title: "Untagged pull request",
    labels: ["bug"],
    state: "open",
    isPullRequest: true,
  },
  {
    number: 13,
    title: "Merged pull request",
    labels: ["TWG:Vote"],
    state: "closed",
    isPullRequest: true,
  },
  {
    number: 14,
    title: "Rename vesting enums",
    labels: ["TWG:Vote"],
    state: "open",
    isPullRequest: true,
    draft: true,
    files: [changedFile({ path: "schema/enums/VestingType.schema.json" })],
  },
];

/** The real Octokit and Anthropic clients, talking over HTTP to local stand-ins for both services. */
describe("run", () => {
  const servers: FakeServer[] = [];
  let folder: string;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "twg-agenda-"));
    mock.method(console, "log", () => {});
    mock.method(console, "warn", () => {});
  });

  afterEach(async () => {
    mock.restoreAll();
    await Promise.all(servers.splice(0).map((server) => server.close()));
    await rm(folder, { recursive: true });
  });

  async function start(
    github: Parameters<typeof startFakeGitHub>[0] = {},
    reply: Parameters<typeof startFakeClaude>[0] = (prompt) =>
      prompt.includes("SAFE")
        ? claudeSummary("Caps SAFE conversions.", ["Adds `conversion_cap`."])
        : claudeSummary("Renames enums.", ["Breaks files that use `OLD`."])
  ) {
    const fakeGitHub = await startFakeGitHub({ issues: ISSUES, ...github });
    const fakeClaude = await startFakeClaude(reply);
    servers.push(fakeGitHub, fakeClaude);
    const env = {
      GITHUB_EVENT_NAME: "schedule",
      GITHUB_REPOSITORY: "octo/ocf",
      GITHUB_TOKEN: "github-token",
      GITHUB_API_URL: fakeGitHub.url,
      GITHUB_STEP_SUMMARY: join(folder, "summary.md"),
      ANTHROPIC_API_KEY: "anthropic-key",
      ANTHROPIC_BASE_URL: fakeClaude.url,
    };
    return { github: fakeGitHub, claude: fakeClaude, env };
  }

  it("opens a discussion for Thursday covering only the open, tagged pull requests", async () => {
    const { github, claude, env } = await start();
    await run(env, AGENDA_MONDAY);

    assert.equal(github.discussions.length, 1);
    const [discussion] = github.discussions;
    assert.equal(
      discussion?.title,
      "TWG Meeting Agenda: Thursday, January 7, 2027"
    );
    assert.equal(discussion?.categoryId, "DIC_general");
    const headings = discussion?.body.match(/^### .*$/gm);
    assert.deepEqual(headings, [
      "### [#10: Add SAFE conversion caps](https://github.com/octo/ocf/pull/10)",
      "### [#14: Rename vesting enums](https://github.com/octo/ocf/pull/14)",
    ]);
    assert.match(discussion.body, /Caps SAFE conversions\./);
    assert.match(discussion.body, /- Breaks files that use `OLD`\./);

    assert.equal(claude.requests.length, 2);
    const [request] = claude.requests;
    assert.equal(request?.headers.authorization, "Bearer anthropic-key");
    assert.equal(request?.body.output_config.format.type, "json_schema");
    assert.match(request?.body.messages[0].content, /conversion_cap/);

    const summary = await readFile(env.GITHUB_STEP_SUMMARY, "utf8");
    assert.ok(summary.includes(discussion.body));
  });

  it("does nothing on the Mondays in between", async () => {
    const { github, claude, env } = await start();
    await run(env, OFF_MONDAY);
    assert.deepEqual(github.requests, []);
    assert.equal(claude.requests.length, 0);
  });

  it("prepares the next meeting's agenda when started by hand on an off week", async () => {
    const { github, env } = await start();
    await run({ ...env, GITHUB_EVENT_NAME: "workflow_dispatch" }, OFF_MONDAY);
    assert.match(github.discussions[0]?.title ?? "", /January 21, 2027$/);
  });

  it("does not post twice, or pay for summaries again, when it is re-run", async () => {
    const { github, claude, env } = await start();
    await run(env, AGENDA_MONDAY);
    await run(env, new Date("2027-01-05T09:00:00Z"));
    assert.equal(github.discussions.length, 1);
    assert.equal(claude.requests.length, 2);
  });

  it("writes the agenda without posting it on a dry run, even with Discussions off", async () => {
    const { github, env } = await start({ hasDiscussionsEnabled: false });
    await run({ ...env, DRY_RUN: "true" }, AGENDA_MONDAY);
    assert.equal(github.discussions.length, 0);
    const summary = await readFile(env.GITHUB_STEP_SUMMARY, "utf8");
    assert.match(summary, /^# TWG Meeting Agenda: Thursday, January 7, 2027/);
    assert.match(summary, /Caps SAFE conversions\./);
  });

  it("posts to the configured category", async () => {
    const { github, env } = await start();
    await run({ ...env, DISCUSSION_CATEGORY: "meetings" }, AGENDA_MONDAY);
    assert.equal(github.discussions[0]?.categoryId, "DIC_meetings");
  });

  it("posts an agenda without asking Claude when nothing is tagged", async () => {
    const { github, claude, env } = await start({ issues: [] });
    await run(env, AGENDA_MONDAY);
    assert.match(github.discussions[0]?.body ?? "", /None this time/);
    assert.equal(claude.requests.length, 0);
  });

  it("still posts when Claude declines one of the pull requests", async () => {
    const { github, claude, env } = await start({}, (prompt) =>
      prompt.includes("SAFE")
        ? claudeMessage("", "refusal")
        : claudeSummary("Renames enums.", [])
    );
    await run(env, AGENDA_MONDAY);
    const body = github.discussions[0]?.body ?? "";
    assert.match(body, /_No summary could be generated\./);
    assert.match(body, /Renames enums\./);
    assert.equal(claude.requests.length, 2);
  });

  it("asks again when an answer does not match the schema", async () => {
    const { github, claude, env } = await start(
      { issues: ISSUES.slice(0, 1) },
      (_prompt, call) =>
        call === 1
          ? claudeMessage('{"summary": "Cut sh', "schema_enforcement_failed")
          : claudeSummary("Second try.", [])
    );
    await run(env, AGENDA_MONDAY);
    assert.match(github.discussions[0]?.body ?? "", /Second try\./);
    assert.equal(claude.requests.length, 2);
  });

  it("fails without posting when the Claude API rejects the key", async () => {
    const { github, env } = await start({}, () => ({
      status: 401,
      body: {
        type: "error",
        error: { type: "authentication_error", message: "invalid x-api-key" },
      },
    }));
    await assert.rejects(run(env, AGENDA_MONDAY), /invalid x-api-key/);
    assert.equal(github.discussions.length, 0);
  });

  it("explains missing setup before paying for any summaries", async () => {
    const off = await start({ hasDiscussionsEnabled: false });
    await assert.rejects(
      run(off.env, AGENDA_MONDAY),
      /Discussions are turned off for octo\/ocf/
    );
    assert.equal(off.claude.requests.length, 0);

    const { env } = await start();
    await assert.rejects(
      run({ ...env, DISCUSSION_CATEGORY: "Agendas" }, AGENDA_MONDAY),
      /no "Agendas" discussion category.*General, Meetings/
    );
    await assert.rejects(
      run({ ...env, ANTHROPIC_API_KEY: "" }, AGENDA_MONDAY),
      /ANTHROPIC_API_KEY is not set/
    );
  });

  it("runs from the command line the way the workflow starts it", async () => {
    const { github, env } = await start();
    const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
    await promisify(execFile)(process.execPath, [entry], {
      env: { ...process.env, ...env, GITHUB_EVENT_NAME: "workflow_dispatch" },
    });
    assert.match(
      github.discussions[0]?.title ?? "",
      /^TWG Meeting Agenda: Thursday, /
    );
  });
});
