import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";

import type { ChangedFile, VotePullRequest } from "../src/github.ts";

export interface FakeIssue {
  number: number;
  title: string;
  labels: string[];
  state: "open" | "closed";
  isPullRequest: boolean;
  draft?: boolean;
  body?: string | null;
  files?: ChangedFile[];
}

export interface FakeDiscussion {
  url: string;
  title: string;
  body: string;
  categoryId: string;
}

interface Reply {
  status?: number;
  headers?: Record<string, string>;
  body: unknown;
}

export interface FakeServer {
  url: string;
  close: () => Promise<void>;
}

async function startServer(
  handle: (request: IncomingMessage, url: URL, body: any) => Reply
): Promise<FakeServer> {
  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
    const reply = handle(request, url, text ? JSON.parse(text) : undefined);
    response.writeHead(reply.status ?? 200, {
      "content-type": "application/json",
      ...reply.headers,
    });
    response.end(JSON.stringify(reply.body));
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve())
  );
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

/** The parts of the GitHub API that the job uses, for the repository `octo/ocf`. */
export async function startFakeGitHub(options: {
  issues?: FakeIssue[];
  discussions?: FakeDiscussion[];
  hasDiscussionsEnabled?: boolean;
}) {
  const issues = options.issues ?? [];
  const discussions = options.discussions ?? [];
  const requests: string[] = [];

  const server = await startServer((request, url, body) => {
    requests.push(`${request.method} ${url.pathname}`);
    if (request.headers.authorization !== "token github-token") {
      return { status: 401, body: { message: "Bad credentials" } };
    }

    if (url.pathname === "/repos/octo/ocf/issues") {
      const matches = issues.filter(
        (issue) =>
          issue.state === url.searchParams.get("state") &&
          issue.labels.includes(url.searchParams.get("labels") ?? "")
      );
      // One result per page, so that anything reading only the first page fails.
      const page = Number(url.searchParams.get("page") ?? 1);
      const next = new URL(url);
      next.searchParams.set("page", String(page + 1));
      const headers: Record<string, string> = {};
      if (page < matches.length) headers.link = `<${next}>; rel="next"`;
      return {
        headers,
        body: matches.slice(page - 1, page).map(toIssueResponse),
      };
    }

    const files = url.pathname.match(
      /^\/repos\/octo\/ocf\/pulls\/(\d+)\/files$/
    );
    if (files) {
      const issue = issues.find(({ number }) => number === Number(files[1]));
      return {
        body: (issue?.files ?? []).map(({ path, ...file }) => ({
          filename: path,
          ...file,
        })),
      };
    }

    if (url.pathname === "/graphql" && body.query.startsWith("query")) {
      return {
        body: {
          data: {
            repository: {
              id: "R_1",
              hasDiscussionsEnabled: options.hasDiscussionsEnabled ?? true,
              discussionCategories: {
                nodes: [
                  { id: "DIC_general", name: "General" },
                  { id: "DIC_meetings", name: "Meetings" },
                ],
              },
              discussions: { nodes: discussions },
            },
          },
        },
      };
    }

    if (url.pathname === "/graphql" && body.query.startsWith("mutation")) {
      const { title, body: text, categoryId } = body.variables.input;
      const discussion = {
        url: `https://github.com/octo/ocf/discussions/${
          100 + discussions.length
        }`,
        title,
        body: text,
        categoryId,
      };
      discussions.push(discussion);
      return { body: { data: { createDiscussion: { discussion } } } };
    }

    return { status: 404, body: { message: `No fake for ${url.pathname}` } };
  });

  return { ...server, discussions, requests };
}

function toIssueResponse(issue: FakeIssue) {
  const kind = issue.isPullRequest ? "pull" : "issues";
  const url = `https://github.com/octo/ocf/${kind}/${issue.number}`;
  return {
    number: issue.number,
    title: issue.title,
    html_url: url,
    user: { login: "alice" },
    created_at: "2026-12-01T09:30:00Z",
    draft: issue.draft ?? false,
    body: issue.body ?? null,
    ...(issue.isPullRequest ? { pull_request: { html_url: url } } : {}),
  };
}

/** The Messages API. `reply` decides each answer from the prompt and how many calls came before. */
export async function startFakeClaude(
  reply: (prompt: string, call: number) => Reply
) {
  const requests: { headers: IncomingMessage["headers"]; body: any }[] = [];
  const server = await startServer((request, _url, body) => {
    requests.push({ headers: request.headers, body });
    return reply(body.messages[0].content, requests.length);
  });
  return { ...server, requests };
}

export function claudeMessage(text: string, stopReason = "end_turn"): Reply {
  return {
    body: {
      id: "msg_1",
      type: "message",
      role: "assistant",
      model: "claude-opus-5-6",
      stop_reason: stopReason,
      content: [
        { type: "thinking", thinking: "", signature: "sig" },
        ...(text ? [{ type: "text", text }] : []),
      ],
      usage: { input_tokens: 1, output_tokens: 1 },
    },
  };
}

export function claudeSummary(summary: string, keyChanges: string[]): Reply {
  return claudeMessage(JSON.stringify({ summary, key_changes: keyChanges }));
}

export function pullRequest(
  overrides: Partial<VotePullRequest> = {}
): VotePullRequest {
  return {
    number: 42,
    title: "Add SAFE conversion caps",
    url: "https://github.com/octo/ocf/pull/42",
    author: "alice",
    openedAt: new Date("2026-12-01T09:30:00Z"),
    isDraft: false,
    description: "Adds an optional cap.",
    files: [changedFile()],
    ...overrides,
  };
}

export function changedFile(overrides: Partial<ChangedFile> = {}): ChangedFile {
  return {
    path: "schema/types/conversion_mechanisms/SAFEConversionMechanism.schema.json",
    status: "modified",
    additions: 4,
    deletions: 1,
    patch: '@@ -1 +1 @@\n+    "conversion_cap": {}',
    ...overrides,
  };
}
