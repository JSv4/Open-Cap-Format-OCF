import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import {
  Financing,
  FundDistributionWaterfall,
  FundEntity,
  FundInterestClass,
  FundInterestIssuance,
  FundPortfolioInvestment,
  FundSideLetter,
  OcfObject,
  Stakeholder,
  Transaction,
  isTransaction,
} from "./Model.js";

/** Manifest property holding file references -> file_type each referenced file must declare. */
export const FUND_MANIFEST_FILE_LISTS: Record<string, string> = {
  fund_entities_files: "OCF_FUND_ENTITIES_FILE",
  fund_interest_classes_files: "OCF_FUND_INTEREST_CLASSES_FILE",
  fund_distribution_waterfalls_files: "OCF_FUND_DISTRIBUTION_WATERFALLS_FILE",
  stakeholders_files: "OCF_STAKEHOLDERS_FILE",
  vesting_terms_files: "OCF_VESTING_TERMS_FILE",
  financings_files: "OCF_FINANCINGS_FILE",
  fund_side_letters_files: "OCF_FUND_SIDE_LETTERS_FILE",
  fund_portfolio_investments_files: "OCF_FUND_PORTFOLIO_INVESTMENTS_FILE",
  fund_transactions_files: "OCF_FUND_TRANSACTIONS_FILE",
};

export interface FundManifest {
  ocf_version: string;
  file_type: "OCF_FUND_MANIFEST_FILE";
  name: string;
  sponsor_name?: string;
  as_of: string;
  generated_at: string;
  [fileList: string]: unknown;
}

export interface LoadedFile {
  /** Path relative to the package root, with forward slashes. */
  filepath: string;
  absolutePath: string;
  json: { file_type: string; items?: OcfObject[]; [key: string]: unknown };
}

export class FundPackageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FundPackageError";
  }
}

export interface LoadOptions {
  /** Verify each referenced file against the md5 recorded in the manifest. Defaults to true. */
  verifyChecksums?: boolean;
}

/**
 * An in-memory OCF fund package: every object from every file referenced by
 * a fund manifest, indexed by id and type. Packages can also be built
 * directly from objects (e.g. in tests or when data arrives over an API).
 */
export default class FundPackage {
  readonly manifest?: FundManifest;
  readonly files: LoadedFile[];
  readonly objects: OcfObject[];

  readonly entities = new Map<string, FundEntity>();
  readonly classes = new Map<string, FundInterestClass>();
  readonly waterfalls = new Map<string, FundDistributionWaterfall>();
  readonly stakeholders = new Map<string, Stakeholder>();
  readonly vestingTerms = new Map<string, OcfObject>();
  readonly financings = new Map<string, Financing>();
  readonly sideLetters = new Map<string, FundSideLetter>();
  readonly portfolioInvestments = new Map<string, FundPortfolioInvestment>();
  /** Transactions in file order. */
  readonly transactions: Transaction[] = [];
  /** Fund interest issuances keyed by the `security_id` they create. */
  readonly issuancesBySecurityId = new Map<string, FundInterestIssuance>();

  constructor(
    objects: OcfObject[],
    manifest?: FundManifest,
    files: LoadedFile[] = []
  ) {
    this.objects = objects;
    this.manifest = manifest;
    this.files = files;
    for (const object of objects) this.index(object);
  }

  static fromObjects(objects: OcfObject[]): FundPackage {
    return new FundPackage(objects);
  }

  /** Loads a fund package from an OCF fund manifest file on disk. */
  static load(manifestPath: string, options: LoadOptions = {}): FundPackage {
    const verifyChecksums = options.verifyChecksums ?? true;
    const root = path.dirname(path.resolve(manifestPath));
    const manifest = readJson(path.resolve(manifestPath)) as FundManifest;
    if (manifest.file_type !== "OCF_FUND_MANIFEST_FILE") {
      throw new FundPackageError(
        `${manifestPath} is not an OCF fund manifest (file_type ${String(
          manifest.file_type
        )})`
      );
    }

    const files: LoadedFile[] = [];
    for (const [listName, expectedType] of Object.entries(
      FUND_MANIFEST_FILE_LISTS
    )) {
      const refs = (manifest[listName] ?? []) as {
        filepath: string;
        md5: string;
      }[];
      for (const ref of refs) {
        const absolutePath = resolveInside(root, ref.filepath);
        if (!fs.existsSync(absolutePath)) {
          throw new FundPackageError(
            `Manifest references missing file ${ref.filepath}`
          );
        }
        const buffer = fs.readFileSync(absolutePath);
        if (verifyChecksums) {
          const actual = createHash("md5").update(buffer).digest("hex");
          if (actual !== ref.md5.toLowerCase()) {
            throw new FundPackageError(
              `Checksum mismatch for ${ref.filepath}: manifest has ${ref.md5}, file is ${actual}`
            );
          }
        }
        const json = parseJson(
          buffer.toString("utf8"),
          ref.filepath
        ) as LoadedFile["json"];
        if (json.file_type !== expectedType) {
          throw new FundPackageError(
            `${ref.filepath} is listed in ${listName} but has file_type ${json.file_type} (expected ${expectedType})`
          );
        }
        files.push({
          filepath: path.relative(root, absolutePath).split(path.sep).join("/"),
          absolutePath,
          json,
        });
      }
    }

    const objects = files.flatMap((file) => file.json.items ?? []);
    return new FundPackage(objects, manifest, files);
  }

  /** Returns every transaction of the given object types, in file order. */
  transactionsOfType<T extends Transaction>(...objectTypes: string[]): T[] {
    const wanted = new Set(objectTypes);
    return this.transactions.filter((tx) => wanted.has(tx.object_type)) as T[];
  }

  /** The FundInterestClass of an issued security, if resolvable. */
  classOfSecurity(securityId: string): FundInterestClass | undefined {
    const issuance = this.issuancesBySecurityId.get(securityId);
    return issuance
      ? this.classes.get(issuance.fund_interest_class_id)
      : undefined;
  }

  /** The FundEntity that issued a security, if resolvable. */
  entityOfSecurity(securityId: string): FundEntity | undefined {
    const interestClass = this.classOfSecurity(securityId);
    return interestClass
      ? this.entities.get(interestClass.fund_entity_id)
      : undefined;
  }

  /** The FundEntity represented by a stakeholder, when a structure vehicle holds interests. */
  entityForStakeholder(stakeholderId: string): FundEntity | undefined {
    for (const entity of this.entities.values()) {
      if (entity.stakeholder_id === stakeholderId) return entity;
    }
    return undefined;
  }

  private index(object: OcfObject) {
    switch (object.object_type) {
      case "FUND_ENTITY":
        this.entities.set(object.id, object as FundEntity);
        return;
      case "FUND_INTEREST_CLASS":
        this.classes.set(object.id, object as FundInterestClass);
        return;
      case "FUND_DISTRIBUTION_WATERFALL":
        this.waterfalls.set(object.id, object as FundDistributionWaterfall);
        return;
      case "STAKEHOLDER":
        this.stakeholders.set(object.id, object as Stakeholder);
        return;
      case "VESTING_TERMS":
        this.vestingTerms.set(object.id, object);
        return;
      case "FINANCING":
        this.financings.set(object.id, object as Financing);
        return;
      case "FUND_SIDE_LETTER":
        this.sideLetters.set(object.id, object as FundSideLetter);
        return;
      case "FUND_PORTFOLIO_INVESTMENT":
        this.portfolioInvestments.set(
          object.id,
          object as FundPortfolioInvestment
        );
        return;
      default:
        if (isTransaction(object)) {
          this.transactions.push(object);
          if (
            object.object_type === "TX_FUND_INTEREST_ISSUANCE" &&
            !this.issuancesBySecurityId.has(String(object.security_id))
          ) {
            const issuance = object as FundInterestIssuance;
            this.issuancesBySecurityId.set(issuance.security_id, issuance);
          }
        }
    }
  }
}

function readJson(absolutePath: string): unknown {
  return parseJson(fs.readFileSync(absolutePath, "utf8"), absolutePath);
}

function parseJson(text: string, label: string): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new FundPackageError(
      `${label} is not valid JSON: ${(e as Error).message}`
    );
  }
}

/** Resolves a manifest-relative path, refusing paths that escape the package directory. */
function resolveInside(root: string, filepath: string): string {
  const resolved = path.resolve(root, filepath);
  const relative = path.relative(root, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new FundPackageError(
      `Manifest file path ${filepath} resolves outside the package directory`
    );
  }
  return resolved;
}
