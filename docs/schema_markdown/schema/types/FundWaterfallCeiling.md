### Type - Fund Waterfall Ceiling

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/FundWaterfallCeiling.schema.json`

_Type representation of the point at which a carried interest split tier stops applying, e.g. once the investor has received three times its contributed capital_

**Data Type:** `OCF TYPE`

**Properties:**

| Property | Type                                                                                                                                                                                                                                                                                                                                                                                                                                    | Description                                                                                             | Required   |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------- |
| metric   | `Enum - Fund Waterfall Ceiling Metric Type`</br></br>_Description:_ Enumeration of the metrics that end a carried interest split tier: MULTIPLE_OF_CONTRIBUTED_CAPITAL (the investor's cumulative distributions divided by its contributed capital) or INTERNAL_RATE_OF_RETURN (the investor's annualized internal rate of return)</br></br>**ONE OF:** </br>&bull; MULTIPLE_OF_CONTRIBUTED_CAPITAL </br>&bull; INTERNAL_RATE_OF_RETURN | Metric that is measured                                                                                 | `REQUIRED` |
| value    | [schema/types/Numeric](./Numeric.md)                                                                                                                                                                                                                                                                                                                                                                                                    | Threshold value of the metric: a multiple (e.g. 3 for 3.0x) or a decimal rate (e.g. 0.25 for a 25% IRR) | `REQUIRED` |

**Source Code:** [schema/types/FundWaterfallCeiling](../../../../schema/types/FundWaterfallCeiling.schema.json)

Copyright © 2026 Open Cap Table Coalition.
