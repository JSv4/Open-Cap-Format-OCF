### Object - Fund Interest Commitment Adjustment Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/adjustment/FundInterestCommitmentAdjustment.schema.json`

**Description:** _Object describing a change to the capital commitment of a fund interest, e.g. an increase at a subsequent closing or a reduction imposed as a default remedy_

**Data Type:** `OCF Object - TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)

**Properties:**

| Property              | Type                                                                                                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                    | `STRING`                                                                                                                        | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments              | [`STRING`]                                                                                                                      | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type           | **Constant:** `TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date                  | [schema/types/Date](../../../types/Date.md)                                                                                     | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id           | `STRING`                                                                                                                        | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| new_commitment_amount | [schema/types/Monetary](../../../types/Monetary.md)                                                                             | Capital commitment of the interest as of the date of this transaction                                                                                                                                                                                                                                                                                                                                                                                                                                       | `REQUIRED` |
| reason_text           | `STRING`                                                                                                                        | Reason for the adjustment                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | -          |

**Source Code:** [schema/objects/transactions/adjustment/FundInterestCommitmentAdjustment](../../../../../../schema/objects/transactions/adjustment/FundInterestCommitmentAdjustment.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT",
    "id": "adj-hp-crestline",
    "date": "2022-04-01",
    "security_id": "sec-hp-crestline",
    "new_commitment_amount": {
      "amount": "4400000.00",
      "currency": "USD"
    },
    "reason_text": "Default remedy under Section 3.6(b) of the Partnership Agreement: commitment reduced to aggregate capital contributions"
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
