/**
 * Isolated integration tests over the sample fund packages in
 * samples/funds: each package is loaded from disk (verifying manifest
 * checksums), validated against the real JSON schemas, checked for
 * cross-object integrity, and its cap table and waterfalls are compared with
 * figures derived independently from the deal terms.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildCapTable, InterestPosition } from "./CapTable.js";
import { benefitPlanInvestorTest } from "./Compliance.js";
import Decimal from "./Decimal.js";
import FundPackage from "./FundPackage.js";
import { checkFundPackage } from "./Integrity.js";
import { runInterestWaterfall } from "./InterestWaterfall.js";
import { buildLedger } from "./Ledger.js";
import SchemaValidator from "./SchemaValidator.js";

const SAMPLES = path.resolve(
  fileURLToPath(import.meta.url),
  "../../../samples/funds"
);
const load = (name: string) =>
  FundPackage.load(path.join(SAMPLES, name, "Manifest.ocf.json"));
const validator = new SchemaValidator();

function positions(
  pkg: FundPackage,
  asOf?: string
): Map<string, InterestPosition> {
  const table = buildCapTable(pkg, { asOf, includeClosed: true });
  return new Map(
    table.entities.flatMap((e) => e.interests).map((p) => [p.security_id, p])
  );
}

/** Asserts the engine reproduces, to the cent, every split recorded for an interest. */
function expectWaterfallReproduced(pkg: FundPackage, securityId: string) {
  const run = runInterestWaterfall(
    pkg,
    buildLedger(pkg, pkg.manifest!.as_of),
    securityId
  );
  expect(run.result.distributions).toHaveLength(run.input.recorded.length);
  run.input.recorded.forEach((recorded, i) => {
    const computed = run.result.distributions[i];
    const pick = (s: { [k: string]: Decimal }) =>
      Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.toFixed(2)]));
    expect([
      securityId,
      pick({ ...computed.investor }),
      pick({ ...computed.general_partner }),
    ]).toEqual([
      securityId,
      pick({ ...recorded.investor }),
      pick({ ...recorded.general_partner }),
    ]);
  });
  return run;
}

describe.each(["venture", "buyout"])("sample fund package: %s", (name) => {
  const pkg = load(name);

  it("loads with valid manifest checksums", () => {
    expect(pkg.manifest?.file_type).toEqual("OCF_FUND_MANIFEST_FILE");
    expect(pkg.files).toHaveLength(9);
  });

  it("conforms to the JSON schemas", () => {
    const manifest = pkg.manifest as unknown as Record<string, unknown>;
    expect(validator.validateFile(manifest, "Manifest.ocf.json")).toEqual([]);
    for (const file of pkg.files) {
      expect([
        file.filepath,
        validator.validateFile(file.json, file.filepath),
      ]).toEqual([file.filepath, []]);
    }
  });

  it("has no integrity errors", () => {
    const errors = checkFundPackage(pkg).filter((i) => i.severity === "ERROR");
    expect(errors).toEqual([]);
  });
});

describe("venture sample (Northwind Ventures Fund II)", () => {
  const pkg = load("venture");
  const p = positions(pkg);

  it("raises no warnings", () => {
    expect(checkFundPackage(pkg)).toEqual([]);
  });

  it("equalizes the second-closing investor", () => {
    const lakeshore = p.get("sec-nw-lakeshore")!;
    // 40,000,000 - 4,425,000 contributed + 840,000 recallable equalization
    expect(lakeshore.unfunded_commitment.toFixed(2)).toEqual("36415000.00");
    expect(lakeshore.recallable_distributions.toFixed(2)).toEqual("840000.00");

    const granite = p.get("sec-nw-granite")!;
    // 2,100,000 equalization + 312,500 fee catch-up count against the commitment;
    // 82,389.04 late-closing interest (8% for 179 days) is paid on top.
    expect(granite.contributed.toFixed(2)).toEqual("2494889.04");
    expect(granite.contributed_outside_commitment.toFixed(2)).toEqual(
      Decimal.from("2100000").times("0.08").times(179).dividedBy(365).toFixed(2)
    );
    expect(granite.unfunded_commitment.toFixed(2)).toEqual("22587500.00");
  });

  it("splits Meridian's history evenly on the secondary transfer", () => {
    const before = positions(pkg, "2025-06-29");
    expect(before.get("sec-nw-meridian")!.status).toEqual("OUTSTANDING");
    expect(before.get("sec-nw-meridian")!.commitment.toFixed(2)).toEqual(
      "28000000.00"
    );
    expect(before.has("sec-nw-northbridge")).toBe(false);

    expect(p.get("sec-nw-meridian")!.status).toEqual("TRANSFERRED");
    for (const id of ["sec-nw-northbridge", "sec-nw-meridian-2"]) {
      expect(p.get(id)!.commitment.toFixed(2)).toEqual("14000000.00");
      expect(p.get(id)!.contributed.toFixed(2)).toEqual("1557500.00");
    }
    const fund = buildCapTable(pkg).entities.find(
      (e) => e.fund_entity_id === "nw-fund-ii"
    )!;
    expect(fund.totals.commitment.toFixed(2)).toEqual("125000000.00");
  });

  it("applies the tiered carry (20% to 3.0x, 25% thereafter) to Lakeshore's Falcon proceeds", () => {
    const run = expectWaterfallReproduced(pkg, "sec-nw-lakeshore");
    // Net contributed capital: 4,425,000 less 840,000 equalization returned
    const capital = Decimal.from("3585000");
    const gross = Decimal.from("12800000");
    const firstTier = capital.times(2).dividedBy("0.8"); // brings the LP to 3.0x
    const carry = firstTier
      .times("0.2")
      .plus(gross.minus(capital).minus(firstTier).times("0.25"));
    const [distribution] = run.result.distributions;
    expect(distribution.investor.RETURN_OF_CAPITAL.toFixed(2)).toEqual(
      capital.toFixed(2)
    );
    expect(distribution.general_partner.CARRIED_INTEREST.toFixed(2)).toEqual(
      carry.toFixed(2)
    );
  });

  it("reproduces every recorded waterfall split", () => {
    for (const id of [
      "sec-nw-lakeshore",
      "sec-nw-bayview",
      "sec-nw-granite",
      "sec-nw-northbridge",
      "sec-nw-meridian-2",
      "sec-nwf-priya",
      "sec-nwf-marcus",
      "sec-nws-meridian",
      "sec-nws-lakeshore",
    ]) {
      expectWaterfallReproduced(pkg, id);
    }
  });

  it("returns every capital account to zero once Falcon is fully realized", () => {
    for (const [id, position] of p) {
      if (position.status === "OUTSTANDING") {
        expect([id, position.capital_account.toFixed(2)]).toEqual([id, "0.00"]);
      }
    }
  });

  it("keeps benefit plan investors below 25% of the LP class", () => {
    const [result] = benefitPlanInvestorTest(pkg, "nw-fund-ii");
    expect(result.percentage.times(100).toFixed(2)).toEqual("20.33");
    expect(result.significant).toBe(false);
  });

  it("models carry points held in the general partner, subject to vesting", () => {
    const alice = pkg.issuancesBySecurityId.get("sec-nw-carry-alice")!;
    expect(alice.quantity).toEqual("60");
    expect(pkg.vestingTerms.has(alice.vesting_terms_id!)).toBe(true);
    expect(
      pkg.transactionsOfType("TX_VESTING_START").map((t) => t.security_id)
    ).toContain("sec-nw-carry-alice");
  });
});

describe("buyout sample (Harbor Point Capital Partners IV)", () => {
  const pkg = load("buyout");
  const p = positions(pkg);

  it("flags plan-asset exposure in the main fund and co-investment vehicle only", () => {
    const warnings = checkFundPackage(pkg).map(
      (i) => `${i.code}:${i.object_id}`
    );
    expect(warnings.sort()).toEqual([
      "BENEFIT_PLAN_INVESTOR_THRESHOLD:cls-hp-coinvest-lp",
      "BENEFIT_PLAN_INVESTOR_THRESHOLD:cls-hp-iv-lp",
    ]);
    const [main] = benefitPlanInvestorTest(pkg, "hp-fund-iv");
    // Ironwood 100,000,000 of 364,400,000 LP commitments; the feeder's investors are not plans
    expect(main.percentage.times(100).toFixed(2)).toEqual("27.44");
    expect(
      benefitPlanInvestorTest(pkg, "hp-cayman")[0].percentage.isZero()
    ).toBe(true);
  });

  it("records Crestline's default and the commitment reduction remedy", () => {
    const crestline = p.get("sec-hp-crestline")!;
    expect(crestline.defaulted.toFixed(2)).toEqual("3200000.00");
    expect(crestline.commitment.toFixed(2)).toEqual("4400000.00");
    expect(crestline.unfunded_commitment.toFixed(2)).toEqual("0.00");
    expect(
      positions(pkg, "2022-03-31")
        .get("sec-hp-crestline")!
        .commitment.toFixed(2)
    ).toEqual("20000000.00");
  });

  it("gives the carry vehicle its carry share of each investor's profit once the catch-up completes", () => {
    const carryPercentage: Record<string, string> = { "sec-hp-summit": "0.15" };
    let totalCarry = Decimal.ZERO;
    for (const id of [
      "sec-hp-summit",
      "sec-hp-ironwood",
      "sec-hp-harmon",
      "sec-hp-crestline",
      "sec-hp-cayman",
    ]) {
      const run = expectWaterfallReproduced(pkg, id);
      const profit = run.result.totals.distributed.minus(
        run.result.totals.contributed
      );
      const expected = profit.times(carryPercentage[id] ?? "0.2");
      expect([id, run.result.totals.general_partner.toFixed(2)]).toEqual([
        id,
        expected.toFixed(2),
      ]);
      totalCarry = totalCarry.plus(run.result.totals.general_partner);
    }
    expect(p.get("sec-hp-iv-slp")!.distributed.toFixed(2)).toEqual(
      totalCarry.toFixed(2)
    );
  });

  it("runs the shared waterfall in euros for the Luxembourg parallel fund", () => {
    for (const id of ["sec-hpl-rheinland", "sec-hpl-calder"])
      expectWaterfallReproduced(pkg, id);
    expect(p.get("sec-hpl-rheinland")!.currency).toEqual("EUR");
    expect(p.get("sec-hpl-slp")!.distributed.toFixed(2)).toEqual("5120000.00");
  });

  it("leaves capital accounts equal to each partner's share of the unrealized Beacon investment", () => {
    const expected: Record<string, string> = {
      "sec-hp-summit": "22500000.00",
      "sec-hp-ironwood": "15000000.00",
      "sec-hp-harmon": "7500000.00",
      "sec-hp-cayman": "9000000.00",
      "sec-hp-gp": "750000.00",
      "sec-hp-crestline": "0.00",
      "sec-hp-iv-slp": "0.00",
      "sec-hpc-kestrel": "6000000.00",
      "sec-hpc-aurora": "3000000.00",
      "sec-hpl-rheinland": "7500000.00",
      "sec-hpl-calder": "4500000.00",
      "sec-hpx-ironwood": "0.00",
      "sec-hpx-summit": "0.00",
    };
    for (const [id, amount] of Object.entries(expected)) {
      expect([id, p.get(id)!.capital_account.toFixed(2)]).toEqual([id, amount]);
    }
  });

  it("passes the feeder's net proceeds through to its investors", () => {
    const feeder = p.get("sec-hp-cayman")!;
    const kestrel = p.get("sec-hpc-kestrel")!;
    const aurora = p.get("sec-hpc-aurora")!;
    expect(kestrel.distributed.plus(aurora.distributed).toFixed(2)).toEqual(
      feeder.distributed.toFixed(2)
    );
    expect(kestrel.contributed.plus(aurora.contributed).toFixed(2)).toEqual(
      feeder.contributed.toFixed(2)
    );
  });

  it("models the layered GP, feeder, blocker and carry vehicle structure", () => {
    const rel = (id: string) =>
      (pkg.entities.get(id)!.relationships ?? []).map(
        (r) => `${r.relationship_type}:${r.related_fund_entity_id}`
      );
    expect(rel("hp-ugp")).toEqual(["GENERAL_PARTNER_OF:hp-gp"]);
    expect(rel("hp-cayman")).toEqual(["FEEDER_INTO:hp-fund-iv"]);
    expect(rel("hp-blocker")).toEqual(["BLOCKER_FOR:hp-cayman"]);
    expect(rel("hp-carry")).toEqual([
      "CARRY_VEHICLE_OF:hp-fund-iv",
      "CARRY_VEHICLE_OF:hp-lux",
    ]);
    expect(
      pkg.waterfalls.get("wf-hp-iv")!.carried_interest_recipient_fund_entity_id
    ).toEqual("hp-carry");
  });

  it("forfeits unvested carry points on a departure", () => {
    expect(p.get("sec-hp-carry-farah")!.status).toEqual("CANCELLED");
    expect(p.get("sec-hp-carry-farah-2")!.quantity!.toNumeric()).toEqual("12");
    const carry = buildCapTable(pkg).entities.find(
      (e) => e.fund_entity_id === "hp-carry"
    )!;
    expect(
      Decimal.sum(
        carry.interests.map((i) => i.quantity ?? Decimal.ZERO)
      ).toNumeric()
    ).toEqual("92");
  });
});
