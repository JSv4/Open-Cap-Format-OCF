### Object - Fund Interest Allocation Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/allocation/FundInterestAllocation.schema.json`

**Description:** _Object describing the allocation of income, gain, loss, fees and expenses to the capital account of a fund interest for a period. The `date` is the last day of the period_

**Data Type:** `OCF Object - TX_FUND_INTEREST_ALLOCATION`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)

**Properties:**

| Property          | Type                                                                                                                 | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                | `STRING`                                                                                                             | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments          | [`STRING`]                                                                                                           | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type       | **Constant:** `TX_FUND_INTEREST_ALLOCATION`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date              | [schema/types/Date](../../../types/Date.md)                                                                          | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id       | `STRING`                                                                                                             | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| period_start_date | [schema/types/Date](../../../types/Date.md)                                                                          | First day of the allocation period                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `REQUIRED` |
| components        | [ [schema/types/FundAllocationComponent](../../../types/FundAllocationComponent.md) ]                                | Amounts allocated, by category                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `REQUIRED` |

**Source Code:** [schema/objects/transactions/allocation/FundInterestAllocation](../../../../../../schema/objects/transactions/allocation/FundInterestAllocation.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-nw-lakeshore-2023",
    "date": "2023-12-31",
    "security_id": "sec-nw-lakeshore",
    "period_start_date": "2023-03-15",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-225000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-160000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "UNREALIZED_GAIN_LOSS",
        "amount": {
          "amount": "640000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-nw-bayview-2023",
    "date": "2023-12-31",
    "security_id": "sec-nw-bayview",
    "period_start_date": "2023-03-15",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-187500.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-120000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "UNREALIZED_GAIN_LOSS",
        "amount": {
          "amount": "480000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-nw-meridian-2023",
    "date": "2023-12-31",
    "security_id": "sec-nw-meridian",
    "period_start_date": "2023-03-15",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-175000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-112000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "UNREALIZED_GAIN_LOSS",
        "amount": {
          "amount": "448000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-nw-gp-2023",
    "date": "2023-12-31",
    "security_id": "sec-nw-ii-gp",
    "period_start_date": "2023-03-15",
    "components": [
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-8000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "UNREALIZED_GAIN_LOSS",
        "amount": {
          "amount": "32000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-nw-granite-2023",
    "date": "2023-12-31",
    "security_id": "sec-nw-granite",
    "period_start_date": "2023-03-15",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-312500.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-100000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "UNREALIZED_GAIN_LOSS",
        "amount": {
          "amount": "400000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-hp-summit-2021",
    "date": "2021-12-31",
    "security_id": "sec-hp-summit",
    "period_start_date": "2021-02-01",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-1968750.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-750000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-hp-ironwood-2021",
    "date": "2021-12-31",
    "security_id": "sec-hp-ironwood",
    "period_start_date": "2021-02-01",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-1500000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-500000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-hp-cayman-2021",
    "date": "2021-12-31",
    "security_id": "sec-hp-cayman",
    "period_start_date": "2021-02-01",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-900000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-300000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-hp-gp-2021",
    "date": "2021-12-31",
    "security_id": "sec-hp-gp",
    "period_start_date": "2021-02-01",
    "components": [
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-25000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ALLOCATION",
    "id": "alc-hp-harmon-2021",
    "date": "2021-12-31",
    "security_id": "sec-hp-harmon",
    "period_start_date": "2021-02-01",
    "components": [
      {
        "allocation_type": "MANAGEMENT_FEE",
        "amount": {
          "amount": "-750000.00",
          "currency": "USD"
        }
      },
      {
        "allocation_type": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "-250000.00",
          "currency": "USD"
        }
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
