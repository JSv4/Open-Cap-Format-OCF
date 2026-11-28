### Waterfall Tier - Preferred Return

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/waterfall_tiers/PreferredReturnTier.schema.json`

_Distributions are made 100% to the investor until it has received a return at `rate` on its unreturned contributed capital, from the date of each contribution to the date of distribution_

**Data Type:** `OCF TYPE`

**Properties:**

| Property             | Type                                                                                                                                                                                                                          | Description                                                                                                      | Required   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------- |
| type                 | **Constant:** `PREFERRED_RETURN`                                                                                                                                                                                              | Scalar Constant                                                                                                  | `REQUIRED` |
| description          | `STRING`                                                                                                                                                                                                                      | Optional summary or text of the tier from the governing document                                                 | -          |
| rate                 | [schema/types/Percentage](../Percentage.md)                                                                                                                                                                                   | Annual preferred return (hurdle) rate (e.g. 0.08 for 8%)                                                         | `REQUIRED` |
| compounding_type     | `Enum - Compounding Type`</br></br>_Description:_ Enumeration of interest compounding types</br></br>**ONE OF:** </br>&bull; COMPOUNDING </br>&bull; SIMPLE                                                                   | Whether the preferred return compounds                                                                           | `REQUIRED` |
| compounding_period   | `Enum - Accrual Period Type`</br></br>_Description:_ Enumeration of interest accrual period types</br></br>**ONE OF:** </br>&bull; DAILY </br>&bull; MONTHLY </br>&bull; QUARTERLY </br>&bull; SEMI_ANNUAL </br>&bull; ANNUAL | Compounding period, measured from the date of each contribution. Required when `compounding_type` is COMPOUNDING | -          |
| day_count_convention | `Enum - Day Count Type`</br></br>_Description:_ Enumeration of how the number of days are determined per period</br></br>**ONE OF:** </br>&bull; ACTUAL_365 </br>&bull; 30_360                                                | Day count convention for partial periods                                                                         | -          |

**Source Code:** [schema/types/waterfall_tiers/PreferredReturnTier](../../../../../schema/types/waterfall_tiers/PreferredReturnTier.schema.json)

Copyright © 2026 Open Cap Table Coalition.
