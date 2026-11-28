### Primitive - Fund Entity Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/primitives/objects/transactions/FundEntityTransaction.schema.json`

**Description** _Abstract transaction object to be extended by all transaction objects that affect a fund vehicle as a whole_

**:warning: Primitives are Abstract and Should Not be Used for Data. They are used to enforce uniformity in OCF data types - specifically "types" and "objects". :warning:**

**Properties:**

| Property       | Type     | Description                                                        | Required   |
| -------------- | -------- | ------------------------------------------------------------------ | ---------- |
| fund_entity_id | `STRING` | Identifier of the FundEntity object, a subject of this transaction | `REQUIRED` |

**Source Code:** [schema/primitives/objects/transactions/FundEntityTransaction](../../../../../../schema/primitives/objects/transactions/FundEntityTransaction.schema.json)

Copyright © 2026 Open Cap Table Coalition.
