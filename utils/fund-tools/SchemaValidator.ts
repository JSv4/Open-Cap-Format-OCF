import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import Ajv, { ErrorObject } from "ajv";
import addFormats from "ajv-formats";

const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), "../../..");
export const SCHEMA_DIR = path.join(REPO_ROOT, "schema");
const FILE_TYPE_LOOKUP = path.join(
  REPO_ROOT,
  "utils",
  "schema-utils",
  "UriLookupForFileType.json"
);

export interface SchemaIssue {
  file?: string;
  item_id?: string;
  object_type?: string;
  message: string;
}

function listSchemaFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSchemaFiles(full);
    return entry.name.endsWith(".schema.json") ? [full] : [];
  });
}

function formatErrors(errors: ErrorObject[] | null | undefined): string {
  return (errors ?? [])
    .map((e) => `${e.instancePath || "/"} ${e.message ?? "is invalid"}`)
    .join("; ");
}

/**
 * Validates OCF (including OCF fund) files and objects against the JSON
 * schemas in this repository, mirroring utils/validate.mjs but usable as a
 * library: object-level errors are reported per item, not just per file.
 */
export default class SchemaValidator {
  readonly ajv: Ajv;
  private readonly fileTypeToSchemaId: Record<string, string>;
  private readonly objectTypeToSchemaId: Record<string, string> = {};

  constructor(schemaDir: string = SCHEMA_DIR) {
    const schemas = listSchemaFiles(schemaDir).map((file) =>
      JSON.parse(fs.readFileSync(file, "utf8"))
    );
    this.ajv = new Ajv({ schemas, allErrors: true });
    addFormats(this.ajv);
    this.fileTypeToSchemaId = JSON.parse(
      fs.readFileSync(FILE_TYPE_LOOKUP, "utf8")
    );
    for (const schema of schemas) {
      const objectType = schema?.properties?.object_type?.const;
      if (
        typeof objectType === "string" &&
        schema.$id.includes("/schema/objects/")
      ) {
        this.objectTypeToSchemaId[objectType] = schema.$id;
      }
    }
  }

  /** Validates a single OCF object (e.g. a FundEntity or transaction) by its `object_type`. */
  validateObject(object: Record<string, unknown>): SchemaIssue[] {
    const objectType = String(object.object_type);
    const id = typeof object.id === "string" ? object.id : undefined;
    const schemaId = this.objectTypeToSchemaId[objectType];
    if (!schemaId) {
      return [
        {
          item_id: id,
          object_type: objectType,
          message: `Unknown object_type ${objectType}`,
        },
      ];
    }
    const validate = this.ajv.getSchema(schemaId);
    if (!validate) throw new Error(`Schema ${schemaId} failed to compile`);
    return validate(object)
      ? []
      : [
          {
            item_id: id,
            object_type: objectType,
            message: formatErrors(validate.errors),
          },
        ];
  }

  /**
   * Validates an OCF file. Manifest files are validated against their file
   * schema; item files are checked for a known `file_type` and each item is
   * validated against its object schema.
   */
  validateFile(json: Record<string, unknown>, label?: string): SchemaIssue[] {
    const fileType = String(json.file_type);
    const schemaId = this.fileTypeToSchemaId[fileType];
    if (!schemaId)
      return [{ file: label, message: `Unknown file_type ${fileType}` }];
    const validate = this.ajv.getSchema(schemaId);
    if (!validate) throw new Error(`Schema ${schemaId} failed to compile`);
    const items = Array.isArray(json.items)
      ? (json.items as Record<string, unknown>[])
      : undefined;
    if (validate(json)) return [];

    const itemIssues = (items ?? []).flatMap((item) =>
      this.validateObject(item).map((issue) => ({ ...issue, file: label }))
    );
    if (itemIssues.length > 0) return itemIssues;
    return [{ file: label, message: formatErrors(validate.errors) }];
  }
}
