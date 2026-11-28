### Object - Fund Interest Contribution Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/contribution/FundInterestContribution.schema.json`

**Description:** _Object describing capital contributed in respect of a fund interest. The `date` is the date the funds were received_

**Data Type:** `OCF Object - TX_FUND_INTEREST_CONTRIBUTION`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)

**Properties:**

| Property        | Type                                                                                                                   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id              | `STRING`                                                                                                               | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments        | [`STRING`]                                                                                                             | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type     | **Constant:** `TX_FUND_INTEREST_CONTRIBUTION`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date            | [schema/types/Date](../../../types/Date.md)                                                                            | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id     | `STRING`                                                                                                               | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| capital_call_id | `STRING`                                                                                                               | Identifier of the FundCapitalCall this contribution responds to, if any                                                                                                                                                                                                                                                                                                                                                                                                                                     | -          |
| amount          | [schema/types/Monetary](../../../types/Monetary.md)                                                                    | Amount contributed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `REQUIRED` |
| components      | [ [schema/types/FundCapitalCallComponent](../../../types/FundCapitalCallComponent.md) ]                                | Breakdown of the contribution by purpose. If absent, the whole amount reduces the unfunded commitment                                                                                                                                                                                                                                                                                                                                                                                                       | -          |

**Source Code:** [schema/objects/transactions/contribution/FundInterestContribution](../../../../../../schema/objects/transactions/contribution/FundInterestContribution.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-nw-lakeshore-1",
    "date": "2023-04-03",
    "security_id": "sec-nw-lakeshore",
    "capital_call_id": "call-nw-ii-1",
    "amount": {
      "amount": "4425000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "4000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "200000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "225000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-nw-bayview-1",
    "date": "2023-04-03",
    "security_id": "sec-nw-bayview",
    "capital_call_id": "call-nw-ii-1",
    "amount": {
      "amount": "3337500.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "3000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "150000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "187500.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-nw-meridian-1",
    "date": "2023-04-03",
    "security_id": "sec-nw-meridian",
    "capital_call_id": "call-nw-ii-1",
    "amount": {
      "amount": "3115000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "2800000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "140000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "175000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-nw-gp-1",
    "date": "2023-04-03",
    "security_id": "sec-nw-ii-gp",
    "capital_call_id": "call-nw-ii-1",
    "amount": {
      "amount": "210000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "200000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "10000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-nwf-priya-1",
    "date": "2023-04-03",
    "security_id": "sec-nwf-priya",
    "capital_call_id": "call-nwf-1",
    "amount": {
      "amount": "102500.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "100000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "2500.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-hpx-ironwood-1",
    "date": "2021-03-15",
    "security_id": "sec-hpx-ironwood",
    "amount": {
      "amount": "15000000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "15000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-hpx-summit-1",
    "date": "2021-03-15",
    "security_id": "sec-hpx-summit",
    "amount": {
      "amount": "25000000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "INVESTMENT",
        "amount": {
          "amount": "25000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-hpc-kestrel-1",
    "date": "2021-09-13",
    "security_id": "sec-hpc-kestrel",
    "capital_call_id": "call-hpc-1",
    "amount": {
      "amount": "8800000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "8000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "200000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "600000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-hpc-aurora-1",
    "date": "2021-09-13",
    "security_id": "sec-hpc-aurora",
    "capital_call_id": "call-hpc-1",
    "amount": {
      "amount": "4400000.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "4000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "100000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "300000.00",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_CONTRIBUTION",
    "id": "con-hp-summit-1",
    "date": "2021-09-15",
    "security_id": "sec-hp-summit",
    "capital_call_id": "call-hp-iv-1",
    "amount": {
      "amount": "32718750.00",
      "currency": "USD"
    },
    "components": [
      {
        "purpose": "BRIDGE_FACILITY_REPAYMENT",
        "amount": {
          "amount": "30000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "purpose": "ORGANIZATIONAL_EXPENSES",
        "amount": {
          "amount": "750000.00",
          "currency": "USD"
        }
      },
      {
        "purpose": "MANAGEMENT_FEE",
        "amount": {
          "amount": "1968750.00",
          "currency": "USD"
        }
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
