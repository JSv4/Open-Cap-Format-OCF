import { VOTE_LABEL, type VotePullRequest } from "./github.ts";
import { meetingAfter } from "./schedule.ts";
import type { PullRequestSummary } from "./summarize.ts";

export interface AgendaItem {
  pullRequest: VotePullRequest;
  summary: PullRequestSummary | null;
}

/** Hidden in the discussion body, so a second run can tell that the agenda is already posted. */
export function agendaMarker(meeting: Date): string {
  return `<!-- twg-agenda:${meeting.toISOString().slice(0, 10)} -->`;
}

export function agendaTitle(meeting: Date): string {
  return `TWG Meeting Agenda: ${formatDay(meeting)}`;
}

export function renderAgenda(meeting: Date, items: AgendaItem[]): string {
  const votes = items.map(({ pullRequest }) => `    - ${link(pullRequest)}`);

  const blocks = [
    agendaMarker(meeting),
    `The Technical Working Group meets on **${formatDay(
      meeting
    )}**. ${describeCount(items.length)}`,
    "## Agenda",
    [
      "1. Additions to the agenda",
      "2. Pull requests up for a vote",
      ...(votes.length > 0 ? votes : ["    - None this time"]),
      "3. Other business",
    ].join("\n"),
    "To add a topic, comment on this discussion.",
  ];

  if (items.length > 0) {
    blocks.push(
      "## Pull requests up for a vote",
      ...items.flatMap(renderItem),
      "---",
      "_Claude wrote these summaries from each pull request's description and diff. Read the pull request before you vote._"
    );
  }

  blocks.push(`_Next meeting: ${formatDay(meetingAfter(meeting))}._`);
  return blocks.join("\n\n") + "\n";
}

function renderItem({ pullRequest, summary }: AgendaItem): string[] {
  const { author, files, isDraft, openedAt } = pullRequest;
  const additions = files.reduce((total, file) => total + file.additions, 0);
  const deletions = files.reduce((total, file) => total + file.deletions, 0);
  const facts = [
    `Opened by [${plainText(author)}](https://github.com/${encodeURIComponent(
      author
    )}) on ${formatDate(openedAt)}`,
    `${files.length} ${
      files.length === 1 ? "file" : "files"
    } changed (+${additions} −${deletions})`,
    ...(isDraft ? ["Still a draft"] : []),
  ];

  const blocks = [`### ${link(pullRequest)}`, facts.join(" · ")];
  if (!summary) {
    blocks.push(
      "_No summary could be generated. Read the pull request for details._"
    );
    return blocks;
  }

  blocks.push(plainText(summary.summary));
  if (summary.keyChanges.length > 0) {
    blocks.push(
      "**Key changes**",
      summary.keyChanges.map((change) => `- ${plainText(change)}`).join("\n")
    );
  }
  if (summary.unseenFiles > 0) {
    blocks.push(
      `_This summary leaves out ${summary.unseenFiles} changed ${
        summary.unseenFiles === 1 ? "file" : "files"
      } with diffs too large to include._`
    );
  }
  return blocks;
}

function describeCount(count: number): string {
  const label = `\`${VOTE_LABEL}\``;
  if (count === 0) return `No open pull requests are tagged ${label}.`;
  if (count === 1) return `One open pull request is tagged ${label}.`;
  return `${count} open pull requests are tagged ${label}.`;
}

function link({ number, title, url }: VotePullRequest): string {
  return `[#${number}: ${plainText(title)}](${url})`;
}

/**
 * Makes text from a pull request or from Claude safe to post under the bot's name: it can hold code
 * spans, but no mentions (which would notify people), HTML, images or disguised links.
 */
export function plainText(text: string): string {
  return (
    text
      .replace(/\s+/g, " ")
      .trim()
      // With only single backticks left, the split below finds the same code spans as GitHub does.
      .replace(/`+/g, "`")
      .split(/(`[^`]*`)/)
      .map((part, index) => (index % 2 === 1 ? part : escapeMarkdown(part)))
      .join("")
  );
}

function escapeMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/[\\<[\]]/g, "\\$&")
    .replace(/@/g, "@&#8203;");
}

function formatDay(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
