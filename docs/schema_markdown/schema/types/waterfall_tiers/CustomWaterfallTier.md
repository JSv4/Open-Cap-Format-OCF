### Waterfall Tier - Custom

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/waterfall_tiers/CustomWaterfallTier.schema.json`

_A waterfall tier that cannot be accurately modelled with any other tier type_

**Data Type:** `OCF TYPE`

**Properties:**

| Property                | Type                   | Description                                                                               | Required   |
| ----------------------- | ---------------------- | ----------------------------------------------------------------------------------------- | ---------- |
| type                    | **Constant:** `CUSTOM` | Scalar Constant                                                                           | `REQUIRED` |
| description             | `STRING`               | Optional summary or text of the tier from the governing document                          | -          |
| custom_tier_description | `STRING`               | Detailed description of the tier. Use language from the governing document where possible | `REQUIRED` |

**Source Code:** [schema/types/waterfall_tiers/CustomWaterfallTier](../../../../../schema/types/waterfall_tiers/CustomWaterfallTier.schema.json)

Copyright © 2026 Open Cap Table Coalition.
