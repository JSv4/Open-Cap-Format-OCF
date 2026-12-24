import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { agendaTitle, plainText, renderAgenda } from "../src/agenda.ts";
import { changedFile, pullRequest } from "./fakes.ts";

const meeting = new Date("2027-01-07T00:00:00Z");

describe("agendaTitle", () => {
  it("names the meeting day", () => {
    assert.equal(
      agendaTitle(meeting),
      "TWG Meeting Agenda: Thursday, January 7, 2027"
    );
  });
});

describe("renderAgenda", () => {
  it("lists each pull request on the agenda and then in detail", () => {
    const body = renderAgenda(meeting, [
      {
        pullRequest: pullRequest(),
        summary: {
          summary: "Adds a cap to SAFE conversions.",
          keyChanges: ["Adds `conversion_cap`.", "No existing files break."],
          unseenFiles: 0,
        },
      },
    ]);

    assert.equal(
      body,
      `<!-- twg-agenda:2027-01-07 -->

The Technical Working Group meets on **Thursday, January 7, 2027**. One open pull request is tagged \`TWG:Vote\`.

## Agenda

1. Additions to the agenda
2. Pull requests up for a vote
    - [#42: Add SAFE conversion caps](https://github.com/octo/ocf/pull/42)
3. Other business

To add a topic, comment on this discussion.

## Pull requests up for a vote

### [#42: Add SAFE conversion caps](https://github.com/octo/ocf/pull/42)

Opened by [alice](https://github.com/alice) on December 1, 2026 · 1 file changed (+4 −1)

Adds a cap to SAFE conversions.

**Key changes**

- Adds \`conversion_cap\`.
- No existing files break.

---

_Claude wrote these summaries from each pull request's description and diff. Read the pull request before you vote._

_Next meeting: Thursday, January 21, 2027._
`
    );
  });

  it("still gives a meeting agenda when nothing is up for a vote", () => {
    const body = renderAgenda(meeting, []);
    assert.match(body, /No open pull requests are tagged `TWG:Vote`\./);
    assert.match(body, / {4}- None this time\n3\. Other business/);
    assert.doesNotMatch(body, /Claude/);
  });

  it("says when a summary is missing, partial, or about a draft", () => {
    const body = renderAgenda(meeting, [
      { pullRequest: pullRequest({ isDraft: true }), summary: null },
      {
        pullRequest: pullRequest({
          number: 43,
          files: [changedFile(), changedFile()],
        }),
        summary: { summary: "Adds samples.", keyChanges: [], unseenFiles: 2 },
      },
    ]);
    assert.match(body, /1 file changed \(\+4 −1\) · Still a draft/);
    assert.match(body, /_No summary could be generated\./);
    assert.match(body, /2 files changed \(\+8 −2\)/);
    assert.match(body, /leaves out 2 changed files with diffs too large/);
    assert.doesNotMatch(body, /\*\*Key changes\*\*/);
  });

  it("does not let a title break out of its link", () => {
    const body = renderAgenda(meeting, [
      {
        pullRequest: pullRequest({ title: "Fix](https://evil.test) [@twg" }),
        summary: null,
      },
    ]);
    assert.ok(
      body.includes(
        "[#42: Fix\\](https://evil.test) \\[@&#8203;twg](https://github.com/octo/ocf/pull/42)"
      )
    );
  });
});

describe("plainText", () => {
  const cases = [
    ["keeps code spans as they are", "Adds `a<b>` here", "Adds `a<b>` here"],
    ["stops mentions", "cc @octo/twg", "cc @&#8203;octo/twg"],
    ["stops encoded mentions", "cc &#64;octo", "cc &amp;#64;octo"],
    ["stops HTML", "<img src=x>", "\\<img src=x>"],
    ["stops links", "[docs](http://x)", "\\[docs\\](http://x)"],
    ["joins lines", "One.\n\n# Two", "One. # Two"],
    ["stops an unclosed code span", "`@octo", "`@&#8203;octo"],
    ["stops an escaped code span", "\\`@octo`", "\\\\`@octo`"],
    ["evens out backtick runs", "``` @a `", "` @a `"],
  ] as const;

  for (const [name, input, expected] of cases) {
    it(name, () => assert.equal(plainText(input), expected));
  }
});
