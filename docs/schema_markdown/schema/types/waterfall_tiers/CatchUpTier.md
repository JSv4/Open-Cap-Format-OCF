### Waterfall Tier - Catch-Up

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/waterfall_tiers/CatchUpTier.schema.json`

_Distributions are split `general_partner_percentage` to the general partner and the balance to the investor until the general partner has received `target_carried_interest_percentage` of cumulative profit distributions (preferred return, catch-up and carried interest)_

**Data Type:** `OCF TYPE`

**Properties:**

| Property                           | Type                                        | Description                                                                                                   | Required   |
| ---------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------- |
| type                               | **Constant:** `CATCH_UP`                    | Scalar Constant                                                                                               | `REQUIRED` |
| description                        | `STRING`                                    | Optional summary or text of the tier from the governing document                                              | -          |
| general_partner_percentage         | [schema/types/Percentage](../Percentage.md) | General partner's share of distributions in this tier (e.g. 1 for a full catch-up, 0.8 for an 80/20 catch-up) | `REQUIRED` |
| target_carried_interest_percentage | [schema/types/Percentage](../Percentage.md) | Share of cumulative profit distributions the general partner must reach before the tier ends (e.g. 0.2)       | `REQUIRED` |

**Source Code:** [schema/types/waterfall_tiers/CatchUpTier](../../../../../schema/types/waterfall_tiers/CatchUpTier.schema.json)

Copyright © 2026 Open Cap Table Coalition.
