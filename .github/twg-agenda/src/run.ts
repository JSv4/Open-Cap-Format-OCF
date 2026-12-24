import { appendFile } from "node:fs/promises";

import Anthropic from "@anthropic-ai/sdk";
import { Octokit } from "@octokit/rest";

import {
  agendaMarker,
  agendaTitle,
  renderAgenda,
  type AgendaItem,
} from "./agenda.ts";
import {
  collectVotePullRequests,
  findDiscussionTarget,
  openDiscussion,
  type Repository,
} from "./github.ts";
import { isAgendaDue, nextMeeting } from "./schedule.ts";
import { summarizePullRequest } from "./summarize.ts";

export async function run(env: NodeJS.ProcessEnv, now: Date): Promise<void> {
  if (env.GITHUB_EVENT_NAME === "schedule" && !isAgendaDue(now)) {
    console.log("No meeting this week, so there is no agenda to post.");
    return;
  }

  const repository = parseRepository(requireEnv(env, "GITHUB_REPOSITORY"));
  const octokit = new Octokit({
    auth: requireEnv(env, "GITHUB_TOKEN"),
    baseUrl: env.GITHUB_API_URL,
  });
  const anthropic = new Anthropic({
    apiKey: requireEnv(env, "ANTHROPIC_API_KEY"),
    baseURL: env.ANTHROPIC_BASE_URL,
  });

  const meeting = nextMeeting(now);
  const isDryRun = env.DRY_RUN === "true";

  // Look up the target first: there is no point paying for summaries that cannot be posted.
  const target = isDryRun
    ? undefined
    : await findDiscussionTarget(
        octokit,
        repository,
        env.DISCUSSION_CATEGORY || "General",
        agendaMarker(meeting)
      );
  if (target?.existingUrl) {
    console.log(`The agenda is already posted: ${target.existingUrl}`);
    return;
  }

  const pullRequests = await collectVotePullRequests(octokit, repository);
  console.log(`Found ${pullRequests.length} open pull requests to vote on.`);

  const items: AgendaItem[] = [];
  for (const pullRequest of pullRequests) {
    console.log(`Summarizing #${pullRequest.number}.`);
    const summary = await summarizePullRequest(anthropic, pullRequest);
    items.push({ pullRequest, summary });
  }

  const title = agendaTitle(meeting);
  const body = renderAgenda(meeting, items);
  if (target) {
    const url = await openDiscussion(octokit, target, title, body);
    console.log(`Opened ${url}`);
  }
  await writeRunSummary(env, `# ${title}\n\n${body}`);
}

/** Shows the agenda on the workflow run's page, or in the terminal when run locally. */
async function writeRunSummary(
  env: NodeJS.ProcessEnv,
  markdown: string
): Promise<void> {
  if (env.GITHUB_STEP_SUMMARY) {
    await appendFile(env.GITHUB_STEP_SUMMARY, markdown);
  } else {
    console.log(markdown);
  }
}

function requireEnv(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. See .github/twg-agenda/README.md for setup.`
    );
  }
  return value;
}

function parseRepository(fullName: string): Repository {
  const [owner, repo] = fullName.split("/");
  if (!owner || !repo) {
    throw new Error(
      `GITHUB_REPOSITORY should look like owner/repo, not "${fullName}".`
    );
  }
  return { owner, repo };
}
