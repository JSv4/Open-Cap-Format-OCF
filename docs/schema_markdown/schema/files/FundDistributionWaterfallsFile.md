### File - Fund Distribution Waterfalls

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/files/FundDistributionWaterfallsFile.schema.json`

**Description:** _JSON containing file type identifier and list of fund distribution waterfalls_

**Data Type:** `OCF_FUND_DISTRIBUTION_WATERFALLS_FILE`

**Composed From:**

- [schema/primitives/files/File](../primitives/files/File.md)

**Properties:**

| Property  | Type                                                                                                                 | Description                                     | Required   |
| --------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------- |
| file_type | **Constant:** `OCF_FUND_DISTRIBUTION_WATERFALLS_FILE`</br>_Defined in [schema/enums/FileType](../enums/FileType.md)_ | Object type field                               | `REQUIRED` |
| items     | [ [schema/objects/FundDistributionWaterfall](../objects/FundDistributionWaterfall.md) ]                              | List of OCF fund distribution waterfall objects | `REQUIRED` |

**Source Code:** [schema/files/FundDistributionWaterfallsFile](../../../../schema/files/FundDistributionWaterfallsFile.schema.json)

Copyright © 2026 Open Cap Table Coalition.
