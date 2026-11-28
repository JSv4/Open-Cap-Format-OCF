### Type - Fund Portfolio Participation

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/FundPortfolioParticipation.schema.json`

_Type representation of one vehicle's economic participation in a portfolio investment_

**Data Type:** `OCF TYPE`

**Properties:**

| Property       | Type                                       | Description                                                                    | Required   |
| -------------- | ------------------------------------------ | ------------------------------------------------------------------------------ | ---------- |
| fund_entity_id | `STRING`                                   | Identifier of the participating FundEntity                                     | `REQUIRED` |
| cost           | [schema/types/Monetary](./Monetary.md)     | Aggregate cost of the vehicle's participation                                  | `REQUIRED` |
| percentage     | [schema/types/Percentage](./Percentage.md) | Vehicle's share of the aggregate investment made by all participating vehicles | -          |

**Source Code:** [schema/types/FundPortfolioParticipation](../../../../schema/types/FundPortfolioParticipation.schema.json)

Copyright © 2026 Open Cap Table Coalition.
