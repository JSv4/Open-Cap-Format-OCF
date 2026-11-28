import { buildCapTable } from "./CapTable.js";
import FundPackage from "./FundPackage.js";
import { buildLedger, orderTransactions } from "./Ledger.js";
import { OcfObject, Transaction } from "./Model.js";
import { baseFundObjects, find } from "./testing/fixtures.js";

const usd = (amount: string) => ({ amount, currency: "USD" });

function issuance(
  id: string,
  security_id: string,
  stakeholder_id: string,
  commitment: string,
  date: string,
  extra: object = {}
) {
  return {
    object_type: "TX_FUND_INTEREST_ISSUANCE",
    id,
    security_id,
    custom_id: id,
    date,
    stakeholder_id,
    fund_interest_class_id: "lp",
    commitment_amount: usd(commitment),
    security_law_exemptions: [],
    ...extra,
  };
}

function capTableFor(objects: OcfObject[], asOf?: string) {
  return buildCapTable(FundPackage.fromObjects(objects), {
    asOf,
    includeClosed: true,
  });
}

function position(objects: OcfObject[], securityId: string, asOf?: string) {
  const table = capTableFor(objects, asOf);
  const found = table.entities
    .flatMap((e) => e.interests)
    .find((p) => p.security_id === securityId);
  if (!found) throw new Error(`no position for ${securityId}`);
  return found;
}

describe("buildCapTable", () => {
  it("computes commitments, contributions, recallable distributions and unfunded commitment", () => {
    const table = capTableFor(baseFundObjects());
    const fund = table.entities.find((e) => e.fund_entity_id === "fund")!;
    const a = fund.interests.find((p) => p.security_id === "sec-a")!;

    expect(a.stakeholder_name).toEqual("Investor A");
    expect(a.commitment.toFixed(2)).toEqual("10000000.00");
    expect(a.contributed.toFixed(2)).toEqual("1000000.00");
    expect(a.distributed.toFixed(2)).toEqual("100000.00");
    expect(a.recallable_distributions.toFixed(2)).toEqual("100000.00");
    // 10,000,000 - 1,000,000 + 100,000 recallable
    expect(a.unfunded_commitment.toFixed(2)).toEqual("9100000.00");
    expect(a.capital_account.toFixed(2)).toEqual("900000.00");
    expect(a.commitment_percentage!.toFixed(6)).toEqual("0.241546");

    expect(fund.totals.commitment.toFixed(2)).toEqual("41400000.00");
    expect(fund.totals.contributed.toFixed(2)).toEqual("4140000.00");
    expect(fund.totals_by_class.lp.commitment.toFixed(2)).toEqual(
      "41000000.00"
    );
    expect(fund.totals_by_class.gpi.commitment.toFixed(2)).toEqual("400000.00");
    expect(table.issues).toEqual([]);
  });

  it("excludes amounts paid outside the commitment from unfunded commitment and capital account", () => {
    const objects = baseFundObjects();
    const contribution = find(objects, "con-sec-a");
    contribution.amount = usd("1050000");
    contribution.components.push({
      purpose: "LATE_CLOSING_INTEREST",
      amount: usd("50000"),
      outside_commitment: true,
    });

    const a = position(objects, "sec-a");
    expect(a.contributed.toFixed(2)).toEqual("1050000.00");
    expect(a.contributed_outside_commitment.toFixed(2)).toEqual("50000.00");
    expect(a.unfunded_commitment.toFixed(2)).toEqual("9100000.00");
    expect(a.capital_account.toFixed(2)).toEqual("900000.00");
  });

  it("rolls net allocations into the capital account", () => {
    const objects = baseFundObjects();
    objects.push({
      object_type: "TX_FUND_INTEREST_ALLOCATION",
      id: "alc-a",
      date: "2024-12-31",
      security_id: "sec-a",
      period_start_date: "2024-01-01",
      components: [
        { allocation_type: "MANAGEMENT_FEE", amount: usd("-200000") },
        { allocation_type: "UNREALIZED_GAIN_LOSS", amount: usd("350000.50") },
      ],
    });
    const a = position(objects, "sec-a");
    expect(a.net_allocations.toFixed(2)).toEqual("150000.50");
    expect(a.capital_account.toFixed(2)).toEqual("1050000.50");
  });

  it("filters transactions by as-of date", () => {
    const a = position(baseFundObjects(), "sec-a", "2024-03-31");
    expect(a.contributed.toFixed(2)).toEqual("1000000.00");
    expect(a.distributed.toFixed(2)).toEqual("0.00");
    expect(
      position(baseFundObjects(), "sec-a", "2024-01-31").contributed.toFixed(2)
    ).toEqual("0.00");
  });

  it("applies commitment adjustments", () => {
    const objects = baseFundObjects();
    objects.push({
      object_type: "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT",
      id: "adj-a",
      date: "2024-03-01",
      security_id: "sec-a",
      new_commitment_amount: usd("12000000"),
    });
    expect(position(objects, "sec-a").commitment.toFixed(2)).toEqual(
      "12000000.00"
    );
    expect(
      position(objects, "sec-a", "2024-02-28").commitment.toFixed(2)
    ).toEqual("10000000.00");
  });

  describe("transfers", () => {
    function withTransfer() {
      const objects = baseFundObjects();
      objects.push(
        {
          object_type: "STAKEHOLDER",
          id: "sh-c",
          name: { legal_name: "Buyer C" },
          stakeholder_type: "INSTITUTION",
        },
        issuance("iss-c", "sec-c", "sh-c", "2500000", "2024-09-30"),
        issuance("iss-a2", "sec-a2", "sh-a", "7500000", "2024-09-30"),
        {
          object_type: "TX_FUND_INTEREST_TRANSFER",
          id: "trf-a",
          date: "2024-09-30",
          security_id: "sec-a",
          commitment_amount: usd("2500000"),
          resulting_security_ids: ["sec-c"],
          balance_security_id: "sec-a2",
        }
      );
      return objects;
    }

    it("moves a pro rata share of history to the transferee and balance interests", () => {
      const objects = withTransfer();
      const c = position(objects, "sec-c");
      const a2 = position(objects, "sec-a2");
      expect(c.contributed.toFixed(2)).toEqual("250000.00");
      expect(c.distributed.toFixed(2)).toEqual("25000.00");
      expect(c.unfunded_commitment.toFixed(2)).toEqual("2275000.00");
      expect(a2.contributed.toFixed(2)).toEqual("750000.00");
      expect(a2.recallable_distributions.toFixed(2)).toEqual("75000.00");
    });

    it("closes the transferred interest and leaves vehicle totals unchanged", () => {
      const objects = withTransfer();
      const table = capTableFor(objects);
      const fund = table.entities.find((e) => e.fund_entity_id === "fund")!;
      expect(
        fund.interests.find((p) => p.security_id === "sec-a")!.status
      ).toEqual("TRANSFERRED");
      expect(fund.totals.commitment.toFixed(2)).toEqual("41400000.00");
      expect(fund.totals.contributed.toFixed(2)).toEqual("4140000.00");

      const outstandingOnly = buildCapTable(FundPackage.fromObjects(objects));
      expect(
        outstandingOnly.entities[0].interests.map((p) => p.security_id)
      ).not.toContain("sec-a");
    });

    it("carries same-day cash flows of the transferred interest", () => {
      const objects = withTransfer();
      objects.push({
        object_type: "TX_FUND_INTEREST_CONTRIBUTION",
        id: "con-a-same-day",
        date: "2024-09-30",
        security_id: "sec-a",
        amount: usd("400000"),
      });
      expect(position(objects, "sec-c").contributed.toFixed(2)).toEqual(
        "350000.00"
      );
      expect(buildLedger(FundPackage.fromObjects(objects)).issues).toEqual([]);
    });

    it("reports events on an interest after it was transferred", () => {
      const objects = withTransfer();
      objects.push({
        object_type: "TX_FUND_INTEREST_CONTRIBUTION",
        id: "con-a-late",
        date: "2024-10-15",
        security_id: "sec-a",
        amount: usd("1"),
      });
      const issues = buildLedger(FundPackage.fromObjects(objects)).issues;
      expect(issues.map((i) => i.code)).toEqual(["SECURITY_NOT_OUTSTANDING"]);
    });
  });

  it("apportions zero-commitment interests by quantity on cancellation", () => {
    const objects = baseFundObjects();
    objects.push(
      {
        object_type: "FUND_INTEREST_CLASS",
        id: "pts",
        fund_entity_id: "gp",
        name: "Carry Points",
        class_type: "CARRIED_INTEREST",
        currency: "USD",
        quantity_unit: "POINTS",
        authorized_quantity: "100",
      },
      {
        ...issuance("iss-p", "sec-p", "sh-a", "0", "2024-01-01", {
          quantity: "20",
        }),
        fund_interest_class_id: "pts",
      },
      {
        object_type: "TX_FUND_INTEREST_DISTRIBUTION",
        id: "dis-p",
        date: "2024-07-01",
        security_id: "sec-p",
        amount: usd("1000"),
      },
      {
        ...issuance("iss-p2", "sec-p2", "sh-a", "0", "2024-08-01", {
          quantity: "15",
        }),
        fund_interest_class_id: "pts",
      },
      {
        object_type: "TX_FUND_INTEREST_CANCELLATION",
        id: "can-p",
        date: "2024-08-01",
        security_id: "sec-p",
        commitment_amount: usd("0"),
        balance_security_id: "sec-p2",
        reason_text: "Forfeiture of unvested points",
      }
    );
    const remaining = position(objects, "sec-p2");
    expect(remaining.quantity!.toNumeric()).toEqual("15");
    expect(remaining.distributed.toFixed(2)).toEqual("750.00");
    expect(position(objects, "sec-p").status).toEqual("CANCELLED");
  });

  it("reports transactions on unknown securities and duplicate security ids", () => {
    const objects = baseFundObjects();
    objects.push(
      {
        object_type: "TX_FUND_INTEREST_CONTRIBUTION",
        id: "con-x",
        date: "2024-03-01",
        security_id: "sec-x",
        amount: usd("1"),
      },
      issuance("iss-a-dup", "sec-a", "sh-a", "1", "2024-03-01")
    );
    const codes = buildLedger(FundPackage.fromObjects(objects))
      .issues.map((i) => i.code)
      .sort();
    expect(codes).toEqual(["DUPLICATE_SECURITY_ID", "UNKNOWN_SECURITY"]);
  });

  it("orders same-day transactions so issuances precede transfers", () => {
    const tx = (id: string, object_type: string, date: string) =>
      ({ id, object_type, date } as Transaction);
    const ordered = orderTransactions([
      tx("t", "TX_FUND_INTEREST_TRANSFER", "2024-01-02"),
      tx("c", "TX_FUND_INTEREST_CONTRIBUTION", "2024-01-02"),
      tx("i", "TX_FUND_INTEREST_ISSUANCE", "2024-01-02"),
      tx("early", "TX_FUND_INTEREST_TRANSFER", "2024-01-01"),
    ]);
    expect(ordered.map((t) => t.id)).toEqual(["early", "i", "c", "t"]);
  });
});
