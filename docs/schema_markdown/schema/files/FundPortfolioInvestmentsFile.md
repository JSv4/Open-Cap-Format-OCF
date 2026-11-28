### File - Fund Portfolio Investments

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/files/FundPortfolioInvestmentsFile.schema.json`

**Description:** _JSON containing file type identifier and list of fund portfolio investments_

**Data Type:** `OCF_FUND_PORTFOLIO_INVESTMENTS_FILE`

**Composed From:**

- [schema/primitives/files/File](../primitives/files/File.md)

**Properties:**

| Property  | Type                                                                                                               | Description                                   | Required   |
| --------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ---------- |
| file_type | **Constant:** `OCF_FUND_PORTFOLIO_INVESTMENTS_FILE`</br>_Defined in [schema/enums/FileType](../enums/FileType.md)_ | Object type field                             | `REQUIRED` |
| items     | [ [schema/objects/FundPortfolioInvestment](../objects/FundPortfolioInvestment.md) ]                                | List of OCF fund portfolio investment objects | `REQUIRED` |

**Source Code:** [schema/files/FundPortfolioInvestmentsFile](../../../../schema/files/FundPortfolioInvestmentsFile.schema.json)

Copyright © 2026 Open Cap Table Coalition.
