### File - Fund Entities

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/files/FundEntitiesFile.schema.json`

**Description:** _JSON containing file type identifier and list of fund entities_

**Data Type:** `OCF_FUND_ENTITIES_FILE`

**Composed From:**

- [schema/primitives/files/File](../primitives/files/File.md)

**Properties:**

| Property  | Type                                                                                                  | Description                     | Required   |
| --------- | ----------------------------------------------------------------------------------------------------- | ------------------------------- | ---------- |
| file_type | **Constant:** `OCF_FUND_ENTITIES_FILE`</br>_Defined in [schema/enums/FileType](../enums/FileType.md)_ | Object type field               | `REQUIRED` |
| items     | [ [schema/objects/FundEntity](../objects/FundEntity.md) ]                                             | List of OCF fund entity objects | `REQUIRED` |

**Source Code:** [schema/files/FundEntitiesFile](../../../../schema/files/FundEntitiesFile.schema.json)

Copyright © 2026 Open Cap Table Coalition.
