### Primitive - Fund Waterfall Tier

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/primitives/types/waterfall_tiers/WaterfallTier.schema.json`

**Description** _Abstract type setting forth required field(s) for ALL distribution waterfall tier types_

**:warning: Primitives are Abstract and Should Not be Used for Data. They are used to enforce uniformity in OCF data types - specifically "types" and "objects". :warning:**

**Properties:**

| Property    | Type                                                                                                                                                                                                                                                                  | Description                                                      | Required   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------- |
| type        | `Enum - Fund Waterfall Tier Type`</br></br>_Description:_ Enumeration of distribution waterfall tier types</br></br>**ONE OF:** </br>&bull; RETURN_OF_CAPITAL </br>&bull; PREFERRED_RETURN </br>&bull; CATCH_UP </br>&bull; CARRIED_INTEREST_SPLIT </br>&bull; CUSTOM | Identifies the specific waterfall tier type                      | `REQUIRED` |
| description | `STRING`                                                                                                                                                                                                                                                              | Optional summary or text of the tier from the governing document | -          |

**Source Code:** [schema/primitives/types/waterfall_tiers/WaterfallTier](../../../../../../schema/primitives/types/waterfall_tiers/WaterfallTier.schema.json)

Copyright © 2026 Open Cap Table Coalition.
