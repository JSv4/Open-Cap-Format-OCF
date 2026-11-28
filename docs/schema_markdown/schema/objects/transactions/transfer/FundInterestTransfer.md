### Object - Fund Interest Transfer Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/transfer/FundInterestTransfer.schema.json`

**Description:** _Object describing the transfer of all or part of a fund interest (e.g. a secondary sale). The transferred commitment carries a pro rata share of the interest's contributed capital, distributions and capital account. Resulting and balance interests are created by separate FundInterestIssuance transactions_

**Data Type:** `OCF Object - TX_FUND_INTEREST_TRANSFER`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)
- [schema/primitives/objects/transactions/transfer/Transfer](../../../primitives/objects/transactions/transfer/Transfer.md)

**Properties:**

| Property                     | Type                                                                                                               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                           | `STRING`                                                                                                           | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments                     | [`STRING`]                                                                                                         | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type                  | **Constant:** `TX_FUND_INTEREST_TRANSFER`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date                         | [schema/types/Date](../../../types/Date.md)                                                                        | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id                  | `STRING`                                                                                                           | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| consideration_text           | `STRING`                                                                                                           | Unstructured text description of consideration provided in exchange for security transfer                                                                                                                                                                                                                                                                                                                                                                                                                   | -          |
| balance_security_id          | `STRING`                                                                                                           | Identifier for the security that holds the remainder balance (for partial transfers)                                                                                                                                                                                                                                                                                                                                                                                                                        | -          |
| resulting_security_ids       | [`STRING`]                                                                                                         | Array of identifiers for new security (or securities) created as a result of the transaction                                                                                                                                                                                                                                                                                                                                                                                                                | `REQUIRED` |
| commitment_amount            | [schema/types/Monetary](../../../types/Monetary.md)                                                                | Capital commitment transferred                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `REQUIRED` |
| purchase_price               | [schema/types/Monetary](../../../types/Monetary.md)                                                                | Price paid by the transferee(s)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| general_partner_consent_date | [schema/types/Date](../../../types/Date.md)                                                                        | Date the general partner consented to the transfer                                                                                                                                                                                                                                                                                                                                                                                                                                                          | -          |

**Source Code:** [schema/objects/transactions/transfer/FundInterestTransfer](../../../../../../schema/objects/transactions/transfer/FundInterestTransfer.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_TRANSFER",
    "id": "trf-nw-meridian",
    "date": "2025-06-30",
    "security_id": "sec-nw-meridian",
    "commitment_amount": {
      "amount": "14000000.00",
      "currency": "USD"
    },
    "resulting_security_ids": [
      "sec-nw-northbridge"
    ],
    "balance_security_id": "sec-nw-meridian-2",
    "purchase_price": {
      "amount": "2600000.00",
      "currency": "USD"
    },
    "general_partner_consent_date": "2025-06-15",
    "consideration_text": "Secondary sale of 50% of the interest, with a pro rata share of contributed capital, distributions and capital account"
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
