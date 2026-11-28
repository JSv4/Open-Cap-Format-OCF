### Waterfall Tier - Carried Interest Split

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/waterfall_tiers/CarriedInterestSplitTier.schema.json`

_Distributions are split `carried_interest_percentage` to the general partner (or carry vehicle) and the balance to the investor. Without a `ceiling`, the tier applies to all remaining distributions and must be the last tier. Successive split tiers with increasing ceilings model tiered ("premium") carry_

**Data Type:** `OCF TYPE`

**Properties:**

| Property                    | Type                                                            | Description                                                                               | Required   |
| --------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------- |
| type                        | **Constant:** `CARRIED_INTEREST_SPLIT`                          | Scalar Constant                                                                           | `REQUIRED` |
| description                 | `STRING`                                                        | Optional summary or text of the tier from the governing document                          | -          |
| carried_interest_percentage | [schema/types/Percentage](../Percentage.md)                     | General partner's share of distributions in this tier (e.g. 0.2 for 20% carried interest) | `REQUIRED` |
| ceiling                     | [schema/types/FundWaterfallCeiling](../FundWaterfallCeiling.md) | Point at which this tier stops applying                                                   | -          |

**Source Code:** [schema/types/waterfall_tiers/CarriedInterestSplitTier](../../../../../schema/types/waterfall_tiers/CarriedInterestSplitTier.schema.json)

Copyright © 2026 Open Cap Table Coalition.
