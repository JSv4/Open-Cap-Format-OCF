### Object - Fund Interest Distribution Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/distribution/FundInterestDistribution.schema.json`

**Description:** _Object describing the distribution made in respect of a single fund interest_

**Data Type:** `OCF Object - TX_FUND_INTEREST_DISTRIBUTION`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)

**Properties:**

| Property             | Type                                                                                                                   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                   | `STRING`                                                                                                               | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments             | [`STRING`]                                                                                                             | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type          | **Constant:** `TX_FUND_INTEREST_DISTRIBUTION`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date                 | [schema/types/Date](../../../types/Date.md)                                                                            | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id          | `STRING`                                                                                                               | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| fund_distribution_id | `STRING`                                                                                                               | Identifier of the FundDistribution this is part of, if any                                                                                                                                                                                                                                                                                                                                                                                                                                                  | -          |
| amount               | [schema/types/Monetary](../../../types/Monetary.md)                                                                    | Amount distributed in respect of the interest, before withholding                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| components           | [ [schema/types/FundDistributionComponent](../../../types/FundDistributionComponent.md) ]                              | Breakdown of the distribution by character                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | -          |
| withholding_amount   | [schema/types/Monetary](../../../types/Monetary.md)                                                                    | Taxes withheld from the distribution                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | -          |

**Source Code:** [schema/objects/transactions/distribution/FundInterestDistribution](../../../../../../schema/objects/transactions/distribution/FundInterestDistribution.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-nw-lakeshore-1",
    "date": "2023-10-06",
    "security_id": "sec-nw-lakeshore",
    "fund_distribution_id": "dist-nw-ii-1",
    "amount": {
      "amount": "872955.62",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "EQUALIZATION",
        "amount": {
          "amount": "840000.00",
          "currency": "USD"
        },
        "is_recallable": true
      },
      {
        "distribution_type": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "32955.62",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-nw-bayview-1",
    "date": "2023-10-06",
    "security_id": "sec-nw-bayview",
    "fund_distribution_id": "dist-nw-ii-1",
    "amount": {
      "amount": "654716.71",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "EQUALIZATION",
        "amount": {
          "amount": "630000.00",
          "currency": "USD"
        },
        "is_recallable": true
      },
      {
        "distribution_type": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "24716.71",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-nw-meridian-1",
    "date": "2023-10-06",
    "security_id": "sec-nw-meridian",
    "fund_distribution_id": "dist-nw-ii-1",
    "amount": {
      "amount": "611068.93",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "EQUALIZATION",
        "amount": {
          "amount": "588000.00",
          "currency": "USD"
        },
        "is_recallable": true
      },
      {
        "distribution_type": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "23068.93",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-nw-gp-1",
    "date": "2023-10-06",
    "security_id": "sec-nw-ii-gp",
    "fund_distribution_id": "dist-nw-ii-1",
    "amount": {
      "amount": "43647.78",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "EQUALIZATION",
        "amount": {
          "amount": "42000.00",
          "currency": "USD"
        },
        "is_recallable": true
      },
      {
        "distribution_type": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "1647.78",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-nw-lakeshore-2",
    "date": "2026-04-15",
    "security_id": "sec-nw-lakeshore",
    "fund_distribution_id": "dist-nw-ii-2",
    "amount": {
      "amount": "10944375.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "3585000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "7359375.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-hp-summit-1",
    "date": "2026-03-02",
    "security_id": "sec-hp-summit",
    "fund_distribution_id": "dist-hp-iv-1",
    "amount": {
      "amount": "97729687.50",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "56531250.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "21932493.29",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "19265944.21",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-hp-ironwood-1",
    "date": "2026-03-02",
    "security_id": "sec-hp-ironwood",
    "fund_distribution_id": "dist-hp-iv-1",
    "amount": {
      "amount": "63600000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "38000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "14743259.30",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "10856740.70",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-hp-cayman-1",
    "date": "2026-03-02",
    "security_id": "sec-hp-cayman",
    "fund_distribution_id": "dist-hp-iv-1",
    "amount": {
      "amount": "38160000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "22800000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "8845955.58",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "6514044.42",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-hp-harmon-1",
    "date": "2026-03-02",
    "security_id": "sec-hp-harmon",
    "fund_distribution_id": "dist-hp-iv-1",
    "amount": {
      "amount": "31800000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "19000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "7371629.65",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "5428370.35",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_DISTRIBUTION",
    "id": "dis-hp-crestline-1",
    "date": "2026-03-02",
    "security_id": "sec-hp-crestline",
    "fund_distribution_id": "dist-hp-iv-1",
    "amount": {
      "amount": "12080000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "4400000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "1806573.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "5873427.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
