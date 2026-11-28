### File - Fund Interest Classes

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/files/FundInterestClassesFile.schema.json`

**Description:** _JSON containing file type identifier and list of fund interest classes_

**Data Type:** `OCF_FUND_INTEREST_CLASSES_FILE`

**Composed From:**

- [schema/primitives/files/File](../primitives/files/File.md)

**Properties:**

| Property  | Type                                                                                                          | Description                             | Required   |
| --------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------- |
| file_type | **Constant:** `OCF_FUND_INTEREST_CLASSES_FILE`</br>_Defined in [schema/enums/FileType](../enums/FileType.md)_ | Object type field                       | `REQUIRED` |
| items     | [ [schema/objects/FundInterestClass](../objects/FundInterestClass.md) ]                                       | List of OCF fund interest class objects | `REQUIRED` |

**Source Code:** [schema/files/FundInterestClassesFile](../../../../schema/files/FundInterestClassesFile.schema.json)

Copyright © 2026 Open Cap Table Coalition.
