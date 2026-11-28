### File - Fund Side Letters

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/files/FundSideLettersFile.schema.json`

**Description:** _JSON containing file type identifier and list of fund side letters_

**Data Type:** `OCF_FUND_SIDE_LETTERS_FILE`

**Composed From:**

- [schema/primitives/files/File](../primitives/files/File.md)

**Properties:**

| Property  | Type                                                                                                      | Description                          | Required   |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------- |
| file_type | **Constant:** `OCF_FUND_SIDE_LETTERS_FILE`</br>_Defined in [schema/enums/FileType](../enums/FileType.md)_ | Object type field                    | `REQUIRED` |
| items     | [ [schema/objects/FundSideLetter](../objects/FundSideLetter.md) ]                                         | List of OCF fund side letter objects | `REQUIRED` |

**Source Code:** [schema/files/FundSideLettersFile](../../../../schema/files/FundSideLettersFile.schema.json)

Copyright © 2026 Open Cap Table Coalition.
