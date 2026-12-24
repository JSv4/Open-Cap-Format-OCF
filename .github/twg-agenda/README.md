# TWG meeting agenda

Every other Monday, starting January 4, 2027, the
[TWG Meeting Agenda](../workflows/twg-meeting-agenda.yml) workflow collects the open pull requests
tagged `TWG:Vote`, has Claude summarize each one, and opens a discussion with the agenda for that
Thursday's meeting. The first meeting is January 7, 2027.

## Setup

1. Turn on Discussions under **Settings > General > Features**.
2. Add an `ANTHROPIC_API_KEY` secret under **Settings > Secrets and variables > Actions**. Create
   the key in the [Claude Console](https://platform.claude.com/).
3. Create the `TWG:Vote` label if the repository does not have it.
4. Optional: agendas go in the **General** category. To use another one, set a
   `TWG_DISCUSSION_CATEGORY` repository variable to its name.

The schedule only runs from the default branch. In a fork, also enable the workflow on the
**Actions** tab, because GitHub turns scheduled workflows off in forks.

To try it out, run the workflow from the **Actions** tab. A dry run is the default: it shows the
agenda on the run's page and does not open a discussion.

## What to expect

-   **Running it by hand** prepares the agenda for the next meeting, whatever the day. Clear **Dry
    run** to post it.
-   **Running it twice** does not post twice. If the meeting already has a discussion, the job stops
    and leaves it as it is, so pull requests tagged later have to be added by hand.
-   **Nothing tagged** still gives an agenda, which says that nothing is up for a vote.
-   **No usable summary** for a pull request, for example because Claude declined it, leaves a note
    in its place. If the Claude API itself fails, the job fails without posting. Re-run it any time
    up to the Thursday of the meeting.
-   **Very large diffs** are left out of the summary, and the agenda says how many files that
    affects. Generated files in `docs/schema_markdown` are always left out.
-   **A quiet repository** stops the schedule: GitHub turns off scheduled workflows in public
    repositories after 60 days without activity. Turn it back on from the **Actions** tab.

The meeting dates are set at the top of [`src/schedule.ts`](./src/schedule.ts), and the time of day
in the workflow file.

## Development

This is a separate package because the Claude SDK needs newer versions of Node.js and TypeScript
than the schema tools in this repository use. It needs Node.js 22.18 or later, which runs TypeScript
without a build step.

```bash
cd .github/twg-agenda
npm ci
npm run typecheck
npm test
```

The tests use local stand-ins for GitHub and Claude, so they need no credentials.
