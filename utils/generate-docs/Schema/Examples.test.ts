import Examples from "./Examples.js";

const item = (object_type: string, id: string) => ({ object_type, id });

describe("Examples", () => {
  describe("#findExampleItemsByObjectTypes", () => {
    it("returns matching items from every example file, in file order", () => {
      const examples = new Examples([
        { items: [item("STAKEHOLDER", "a"), item("STOCK_CLASS", "b")] },
        { file_type: "OCF_MANIFEST_FILE" },
        { items: [item("STAKEHOLDER", "c")] },
      ]);

      expect(examples.findExampleItemsByObjectTypes(["STAKEHOLDER"])).toEqual([
        item("STAKEHOLDER", "a"),
        item("STAKEHOLDER", "c"),
      ]);
    });

    it("caps the examples taken from any one file", () => {
      const many = Array.from({ length: 12 }, (_, i) =>
        item("TX_FUND_INTEREST_ALLOCATION", `alloc-${i}`)
      );
      const examples = new Examples([
        { items: many },
        { items: many.slice(0, 2) },
      ]);

      const found = examples.findExampleItemsByObjectTypes([
        "TX_FUND_INTEREST_ALLOCATION",
      ]);

      expect(found).toHaveLength(Examples.MAX_EXAMPLES_PER_FILE + 2);
      expect(found[0]).toEqual(item("TX_FUND_INTEREST_ALLOCATION", "alloc-0"));
    });
  });
});
