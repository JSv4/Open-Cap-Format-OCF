/**
 * Renders the documentation for every schema in /schema, using the sample
 * files as examples, to prove the fund schemas are compatible with the docs
 * generator (which `npm run docs:generate` and the publish workflow run).
 */
import fs from "node:fs";
import path from "node:path";

import Schema, {
  REPO_ROOT,
  SchemaNodeJson,
  ExampleJson,
} from "./Schema/Schema.js";
import Examples from "./Schema/Examples.js";

function readJsonTree(dir: string): any[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return readJsonTree(full);
    return entry.name.endsWith(".json")
      ? [JSON.parse(fs.readFileSync(full, "utf8"))]
      : [];
  });
}

describe("fund schema documentation", () => {
  const schema = new Schema(
    readJsonTree(path.join(REPO_ROOT, "schema")) as SchemaNodeJson[],
    readJsonTree(path.join(REPO_ROOT, "samples")) as ExampleJson[]
  );
  const page = (relativeId: string) =>
    schema.findSchemaNodeBySchemaRelativeId(relativeId).markdownOutput();

  it("renders a page for every schema", () => {
    for (const node of schema.schemaNodes) {
      expect(() => node.markdownOutput()).not.toThrow();
    }
  });

  it("documents fund objects with their properties and sample examples", () => {
    const entity = page("objects/FundEntity.schema.json");
    expect(entity).toContain("OCF Object - FUND_ENTITY");
    expect(entity).toContain("relationships");
    expect(entity).toContain("**Examples:**");
    expect(entity).toContain("Northwind Ventures Fund II, L.P.");
  });

  it("links waterfall tiers from the waterfall object", () => {
    const waterfall = page("objects/FundDistributionWaterfall.schema.json");
    for (const tier of [
      "ReturnOfCapitalTier",
      "PreferredReturnTier",
      "CatchUpTier",
      "CarriedInterestSplitTier",
      "CustomWaterfallTier",
    ]) {
      expect(waterfall).toContain(tier);
    }
  });

  it("caps examples taken from large sample files", () => {
    const allocation = page(
      "objects/transactions/allocation/FundInterestAllocation.schema.json"
    );
    const examples =
      allocation.match(/"object_type": "TX_FUND_INTEREST_ALLOCATION"/g) ?? [];
    expect(examples).toHaveLength(Examples.MAX_EXAMPLES_PER_FILE * 2);
  });
});
