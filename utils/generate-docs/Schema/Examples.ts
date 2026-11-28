export type ExampleJson =
  | {
      items: Array<{ object_type: string }>;
    }
  | {};

/**
 * Represents JSON examples of OCF.
 */
export default class Examples {
  /**
   * Maximum examples of an object type taken from any one sample file, so
   * that large sample packages (e.g. a fund's full transaction history) do
   * not flood the generated documentation.
   */
  static readonly MAX_EXAMPLES_PER_FILE = 5;

  protected readonly examplesJson: ExampleJson[];

  constructor(examplesJson: ExampleJson[]) {
    this.examplesJson = examplesJson;
  }

  findExampleItemsByObjectTypes = (objectTypes: string[]) =>
    this.examplesJson.flatMap((exampleJson) =>
      "items" in exampleJson
        ? exampleJson["items"]
            .filter((item) => objectTypes.includes(item["object_type"]))
            .slice(0, Examples.MAX_EXAMPLES_PER_FILE)
        : []
    );
}
