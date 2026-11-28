### Object - Fund Capital Call Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/capital_call/FundCapitalCall.schema.json`

**Description:** _Object describing a capital call (drawdown) notice issued by a fund vehicle. The `date` is the notice date. Each investor's funding is recorded with a FundInterestContribution and any failure to fund with a FundInterestDefault_

**Data Type:** `OCF Object - TX_FUND_CAPITAL_CALL`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/FundEntityTransaction](../../../primitives/objects/transactions/FundEntityTransaction.md)

**Properties:**

| Property                | Type                                                                                                          | Description                                                                                                   | Required   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------- |
| id                      | `STRING`                                                                                                      | Identifier for the object                                                                                     | `REQUIRED` |
| comments                | [`STRING`]                                                                                                    | Unstructured text comments related to and stored for the object                                               | -          |
| object_type             | **Constant:** `TX_FUND_CAPITAL_CALL`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                             | `REQUIRED` |
| date                    | [schema/types/Date](../../../types/Date.md)                                                                   | Date on which the transaction occurred                                                                        | `REQUIRED` |
| fund_entity_id          | `STRING`                                                                                                      | Identifier of the FundEntity object, a subject of this transaction                                            | `REQUIRED` |
| call_number             | `INTEGER`                                                                                                     | Sequential number of the call                                                                                 | -          |
| due_date                | [schema/types/Date](../../../types/Date.md)                                                                   | Date by which capital must be contributed                                                                     | `REQUIRED` |
| amount                  | [schema/types/Monetary](../../../types/Monetary.md)                                                           | Aggregate amount called                                                                                       | `REQUIRED` |
| components              | [ [schema/types/FundCapitalCallComponent](../../../types/FundCapitalCallComponent.md) ]                       | Breakdown of the call by purpose                                                                              | -          |
| fund_interest_class_ids | [`STRING`]                                                                                                    | Classes from which capital is called. If absent, capital is called from all classes with unfunded commitments | -          |

**Source Code:** [schema/objects/transactions/capital_call/FundCapitalCall](../../../../../../schema/objects/transactions/capital_call/FundCapitalCall.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-nw-ii-1",
    "date": "2023-03-20",
    "fund_entity_id": "nw-fund-ii",
    "call_number": 1,
    "due_date": "2023-04-03",
    "amount": {
      "amount": "11087500.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "10000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "500000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "587500.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-nw-ii-lp",
      "cls-nw-ii-gp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-nwf-1",
    "date": "2023-03-20",
    "fund_entity_id": "nw-founders-ii",
    "call_number": 1,
    "due_date": "2023-04-03",
    "amount": {
      "amount": "153750.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "150000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "3750.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-nw-founders-lp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-nw-ii-2",
    "date": "2023-09-15",
    "fund_entity_id": "nw-fund-ii",
    "call_number": 2,
    "due_date": "2023-09-29",
    "amount": {
      "amount": "2494889.04",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "EQUALIZATION",
        "amount": {
          "amount": "2100000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "312500.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "82389.04",
          "currency": "USD"
        },
        "outside_commitment": true
      }
    ],
    "fund_interest_class_ids": [
      "cls-nw-ii-lp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-hpc-1",
    "date": "2021-09-01",
    "fund_entity_id": "hp-cayman",
    "call_number": 1,
    "due_date": "2021-09-13",
    "amount": {
      "amount": "13200000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "12000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "300000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "900000.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-hp-cayman-lp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-hp-iv-1",
    "date": "2021-09-01",
    "fund_entity_id": "hp-fund-iv",
    "call_number": 1,
    "due_date": "2021-09-15",
    "amount": {
      "amount": "84343750.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "77000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "1925000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "5418750.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-hp-iv-lp",
      "cls-hp-iv-gp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-hpl-1",
    "date": "2021-09-01",
    "fund_entity_id": "hp-lux",
    "call_number": 1,
    "due_date": "2021-09-15",
    "amount": {
      "amount": "17600000.00",
      "currency": "EUR"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "16000000.00",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "400000.00",
          "currency": "EUR"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "1200000.00",
          "currency": "EUR"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-hp-lux-lp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-hpc-2",
    "date": "2022-03-01",
    "fund_entity_id": "hp-cayman",
    "call_number": 2,
    "due_date": "2022-03-11",
    "amount": {
      "amount": "9600000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "9000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-beacon"
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "600000.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-hp-cayman-lp"
    ]
  },
  {
    "object_type": "TX_FUND_CAPITAL_CALL",
    "id": "call-hp-iv-2",
    "date": "2022-03-01",
    "fund_entity_id": "hp-fund-iv",
    "call_number": 2,
    "due_date": "2022-03-15",
    "amount": {
      "amount": "61362500.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "57750000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-beacon"
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "3612500.00",
          "currency": "USD"
        }
      }
    ],
    "fund_interest_class_ids": [
      "cls-hp-iv-lp",
      "cls-hp-iv-gp"
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
