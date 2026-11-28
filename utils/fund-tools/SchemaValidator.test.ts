import SchemaValidator from "./SchemaValidator.js";
import { baseFundObjects, find } from "./testing/fixtures.js";

const validator = new SchemaValidator();

const issuance = () => {
  const { ...copy } = find(baseFundObjects(), "iss-a");
  return copy;
};

describe("SchemaValidator", () => {
  it("accepts every object in the unit test fixture", () => {
    for (const object of baseFundObjects()) {
      expect([object.id, validator.validateObject(object)]).toEqual([
        object.id,
        [],
      ]);
    }
  });

  it("requires a commitment on fund interest issuances", () => {
    const object = issuance();
    delete object.commitment_amount;
    const [issue] = validator.validateObject(object);
    expect(issue.message).toMatch(/commitment_amount/);
  });

  it("rejects properties that are not part of the standard", () => {
    const object = { ...issuance(), carried_interest: "0.2" };
    expect(validator.validateObject(object)[0].message).toMatch(
      /additional properties/
    );
  });

  it("enforces OCF primitive types such as Percentage and Monetary", () => {
    const waterfall = find(baseFundObjects(), "wf");
    waterfall.tiers[3].carried_interest_percentage = "1.2";
    expect(validator.validateObject(waterfall)).toHaveLength(1);

    const call = find(baseFundObjects(), "call-1");
    call.amount = { amount: "1,000", currency: "USD" };
    expect(validator.validateObject(call)[0].message).toMatch(/amount/);
  });

  it("only accepts known waterfall tier types", () => {
    const waterfall = find(baseFundObjects(), "wf");
    waterfall.tiers.push({ type: "HURDLE", rate: "0.08" });
    expect(validator.validateObject(waterfall)).toHaveLength(1);
  });

  it("validates enumerations such as the fund entity type", () => {
    const entity = find(baseFundObjects(), "fund");
    entity.entity_type = "HEDGE_FUND";
    expect(validator.validateObject(entity)[0].message).toMatch(
      /allowed values/
    );
  });

  it("reports unknown object types", () => {
    expect(
      validator.validateObject({ id: "x", object_type: "FUND_THING" })[0]
        .message
    ).toMatch(/Unknown object_type FUND_THING/);
  });

  it("requires the core file lists in a fund manifest", () => {
    const manifest = {
      ocf_version: "1.1.1-alpha+main",
      file_type: "OCF_FUND_MANIFEST_FILE",
      name: "Example",
      as_of: "2024-12-31",
      generated_at: "2025-01-02T10:00:00Z",
      fund_entities_files: [
        {
          filepath: "./FundEntities.ocf.json",
          md5: "d41d8cd98f00b204e9800998ecf8427e",
        },
      ],
      fund_interest_classes_files: [],
      stakeholders_files: [
        {
          filepath: "./Stakeholders.ocf.json",
          md5: "d41d8cd98f00b204e9800998ecf8427e",
        },
      ],
    };
    expect(validator.validateFile(manifest)[0].message).toMatch(
      /fund_transactions_files/
    );
  });

  it("reports per-item errors for item files", () => {
    const entity = find(baseFundObjects(), "fund");
    delete entity.legal_form;
    const issues = validator.validateFile(
      {
        file_type: "OCF_FUND_ENTITIES_FILE",
        items: [find(baseFundObjects(), "gp"), entity],
      },
      "FundEntities.ocf.json"
    );
    expect(issues).toEqual([
      expect.objectContaining({
        file: "FundEntities.ocf.json",
        item_id: "fund",
        object_type: "FUND_ENTITY",
      }),
    ]);
  });

  it("rejects objects placed in the wrong kind of file", () => {
    const issues = validator.validateFile({
      file_type: "OCF_FUND_TRANSACTIONS_FILE",
      items: [find(baseFundObjects(), "fund")],
    });
    expect(issues).toHaveLength(1);
    expect(issues[0].item_id).toBeUndefined();
  });
});
