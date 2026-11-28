import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import FundPackage, { FundPackageError } from "./FundPackage.js";

const SAMPLES = path.resolve(
  fileURLToPath(import.meta.url),
  "../../../samples/funds"
);

/** Copies a sample package to a fresh temp directory so a test can tamper with it. */
function copyPackage(name: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ocf-fund-"));
  for (const file of fs.readdirSync(path.join(SAMPLES, name))) {
    fs.copyFileSync(path.join(SAMPLES, name, file), path.join(dir, file));
  }
  return dir;
}

function editManifest(dir: string, edit: (manifest: any) => void) {
  const file = path.join(dir, "Manifest.ocf.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  edit(manifest);
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
}

describe("FundPackage", () => {
  const temps: string[] = [];
  const temp = (name: string) => {
    const dir = copyPackage(name);
    temps.push(dir);
    return dir;
  };
  afterAll(() =>
    temps.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true }))
  );

  describe(".load", () => {
    it("loads every file listed in a fund manifest and indexes the objects", () => {
      const pkg = FundPackage.load(
        path.join(SAMPLES, "venture", "Manifest.ocf.json")
      );

      expect(pkg.manifest?.name).toEqual("Northwind Ventures Fund II");
      expect(pkg.files.map((f) => f.filepath)).toContain(
        "FundTransactions.ocf.json"
      );
      expect(pkg.entities.get("nw-fund-ii")?.entity_type).toEqual("MAIN_FUND");
      expect(
        pkg.classes.get("cls-nw-ii-lp")?.distribution_waterfall_id
      ).toEqual("wf-nw-ii");
      expect(pkg.stakeholders.size).toBeGreaterThan(0);
      expect(pkg.financings.get("close-nw-2")?.issuance_ids).toEqual([
        "iss-nw-granite",
      ]);
      expect(pkg.entityOfSecurity("sec-nw-northbridge")?.id).toEqual(
        "nw-fund-ii"
      );
      expect(pkg.entityForStakeholder("sh-nw-gp")?.id).toEqual("nw-gp");
    });

    it("rejects files whose checksum does not match the manifest", () => {
      const dir = temp("venture");
      fs.appendFileSync(path.join(dir, "Stakeholders.ocf.json"), " ");
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"))
      ).toThrow(/Checksum mismatch for \.\/Stakeholders\.ocf\.json/);
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"), {
          verifyChecksums: false,
        })
      ).not.toThrow();
    });

    it("rejects files listed under the wrong manifest property", () => {
      const dir = temp("venture");
      editManifest(dir, (m) => {
        m.fund_entities_files = m.stakeholders_files;
      });
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"), {
          verifyChecksums: false,
        })
      ).toThrow(
        /has file_type OCF_STAKEHOLDERS_FILE \(expected OCF_FUND_ENTITIES_FILE\)/
      );
    });

    it("refuses file paths that escape the package directory", () => {
      const dir = temp("venture");
      editManifest(dir, (m) => {
        m.fund_side_letters_files = [
          { filepath: "../../outside.ocf.json", md5: "0".repeat(32) },
        ];
      });
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"))
      ).toThrow(FundPackageError);
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"))
      ).toThrow(/outside the package/);
    });

    it("reports missing files and non-fund manifests", () => {
      const dir = temp("buyout");
      fs.rmSync(path.join(dir, "FundSideLetters.ocf.json"));
      expect(() =>
        FundPackage.load(path.join(dir, "Manifest.ocf.json"))
      ).toThrow(/missing file/);
      expect(() =>
        FundPackage.load(path.join(dir, "Stakeholders.ocf.json"))
      ).toThrow(/not an OCF fund manifest/);
    });
  });

  it("can be built directly from objects", () => {
    const pkg = FundPackage.fromObjects([
      {
        object_type: "FUND_ENTITY",
        id: "f",
        legal_name: "F",
        entity_type: "MAIN_FUND",
        legal_form: "LIMITED_PARTNERSHIP",
        country_of_formation: "US",
      },
      {
        object_type: "TX_FUND_CAPITAL_CALL",
        id: "c",
        date: "2024-01-01",
        fund_entity_id: "f",
      },
    ]);
    expect(pkg.manifest).toBeUndefined();
    expect(
      pkg.transactionsOfType("TX_FUND_CAPITAL_CALL").map((t) => t.id)
    ).toEqual(["c"]);
  });
});
