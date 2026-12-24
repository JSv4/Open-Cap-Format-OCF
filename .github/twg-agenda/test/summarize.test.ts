import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildPrompt } from "../src/summarize.ts";
import { changedFile, pullRequest } from "./fakes.ts";

describe("buildPrompt", () => {
  it("includes the title, the description and every diff", () => {
    const { prompt, unseenFiles } = buildPrompt(pullRequest());
    assert.match(prompt, /<title>\nAdd SAFE conversion caps\n<\/title>/);
    assert.match(prompt, /<description>\nAdds an optional cap\./);
    assert.match(
      prompt,
      /SAFEConversionMechanism\.schema\.json \(modified, \+4 -1\)\n@@ -1 \+1 @@/
    );
    assert.equal(unseenFiles, 0);
  });

  it("names generated docs without their diffs, and does not count them as unseen", () => {
    const { prompt, unseenFiles } = buildPrompt(
      pullRequest({
        files: [
          changedFile({
            path: "docs/schema_markdown/schema/types/Cap.md",
            patch: "+generated text",
          }),
        ],
      })
    );
    assert.match(prompt, /<generated_docs.*\ndocs\/schema_markdown\//);
    assert.doesNotMatch(prompt, /generated text/);
    assert.equal(unseenFiles, 0);
  });

  it("counts diffs that GitHub leaves out, but not renames, which have none", () => {
    const { prompt, unseenFiles } = buildPrompt(
      pullRequest({
        files: [
          changedFile({ path: "samples/Big.ocf.json", patch: undefined }),
          changedFile({
            path: "schema/Renamed.schema.json",
            status: "renamed",
            additions: 0,
            deletions: 0,
            patch: undefined,
          }),
        ],
      })
    );
    assert.equal(unseenFiles, 1);
    assert.match(prompt, /<files_not_shown.*\nsamples\/Big\.ocf\.json/);
    assert.match(prompt, /<diff>\nschema\/Renamed\.schema\.json \(renamed/);
  });

  it("spends the diff budget on the schema before anything else", () => {
    const { prompt, unseenFiles } = buildPrompt(
      pullRequest({
        files: [
          changedFile({ path: "samples/A.json", patch: "s".repeat(200_000) }),
          changedFile({ path: "schema/B.json", patch: "b".repeat(200_000) }),
          changedFile({ path: "utils/small.ts", patch: "+small" }),
        ],
      })
    );
    assert.equal(unseenFiles, 1);
    assert.match(prompt, /<files_not_shown.*\nsamples\/A\.json/);
    assert.ok(prompt.includes("b".repeat(200_000)));
    assert.match(prompt, /\+small/);
  });
});
