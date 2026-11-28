### Type - Management Fee Terms

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/ManagementFeeTerms.schema.json`

_Type representation of the management fee terms of a class of fund interests_

**Data Type:** `OCF TYPE`

**Properties:**

| Property          | Type                                                                                                                                                                                                                          | Description                                                                                                                                    | Required   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| periods           | [ [schema/types/ManagementFeePeriod](./ManagementFeePeriod.md) ]                                                                                                                                                              | Fee schedule periods in chronological order                                                                                                    | `REQUIRED` |
| payment_frequency | `Enum - Accrual Period Type`</br></br>_Description:_ Enumeration of interest accrual period types</br></br>**ONE OF:** </br>&bull; DAILY </br>&bull; MONTHLY </br>&bull; QUARTERLY </br>&bull; SEMI_ANNUAL </br>&bull; ANNUAL | How often the fee is paid                                                                                                                      | -          |
| paid_in_advance   | `BOOLEAN`                                                                                                                                                                                                                     | True if the fee is paid at the start of each payment period, false if in arrears                                                               | -          |
| offset_percentage | [schema/types/Percentage](./Percentage.md)                                                                                                                                                                                    | Share of transaction, monitoring, director and similar fees received by the manager that reduces the management fee (e.g. 1 for a 100% offset) | -          |

**Source Code:** [schema/types/ManagementFeeTerms](../../../../schema/types/ManagementFeeTerms.schema.json)

Copyright © 2026 Open Cap Table Coalition.
