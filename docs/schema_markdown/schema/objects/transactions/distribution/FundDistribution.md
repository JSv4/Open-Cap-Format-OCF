### Object - Fund Distribution Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/distribution/FundDistribution.schema.json`

**Description:** _Object describing a distribution made by a fund vehicle. Each holder's share is recorded with a FundInterestDistribution_

**Data Type:** `OCF Object - TX_FUND_DISTRIBUTION`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/FundEntityTransaction](../../../primitives/objects/transactions/FundEntityTransaction.md)

**Properties:**

| Property            | Type                                                                                                          | Description                                                                                 | Required   |
| ------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------- |
| id                  | `STRING`                                                                                                      | Identifier for the object                                                                   | `REQUIRED` |
| comments            | [`STRING`]                                                                                                    | Unstructured text comments related to and stored for the object                             | -          |
| object_type         | **Constant:** `TX_FUND_DISTRIBUTION`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                           | `REQUIRED` |
| date                | [schema/types/Date](../../../types/Date.md)                                                                   | Date on which the transaction occurred                                                      | `REQUIRED` |
| fund_entity_id      | `STRING`                                                                                                      | Identifier of the FundEntity object, a subject of this transaction                          | `REQUIRED` |
| distribution_number | `INTEGER`                                                                                                     | Sequential number of the distribution                                                       | -          |
| amount              | [schema/types/Monetary](../../../types/Monetary.md)                                                           | Aggregate amount distributed to all holders, including carried interest, before withholding | `REQUIRED` |
| components          | [ [schema/types/FundDistributionComponent](../../../types/FundDistributionComponent.md) ]                     | Breakdown of the distribution by character                                                  | -          |

**Source Code:** [schema/objects/transactions/distribution/FundDistribution](../../../../../../schema/objects/transactions/distribution/FundDistribution.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-nw-ii-1",
    "date": "2023-10-06",
    "fund_entity_id": "nw-fund-ii",
    "distribution_number": 1,
    "amount": {
      "amount": "2182389.04",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "EQUALIZATION",
        "amount": {
          "amount": "2100000.00",
          "currency": "USD"
        },
        "is_recallable": true
      },
      {
        "distribution_type": "LATE_CLOSING_INTEREST",
        "amount": {
          "amount": "82389.04",
          "currency": "USD"
        }
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-nw-ii-2",
    "date": "2026-04-15",
    "fund_entity_id": "nw-fund-ii",
    "distribution_number": 2,
    "amount": {
      "amount": "40000000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "11400000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "22949812.50",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "CARRIED_INTEREST",
        "amount": {
          "amount": "5650187.50",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-nwf-1",
    "date": "2026-04-15",
    "fund_entity_id": "nw-founders-ii",
    "distribution_number": 1,
    "amount": {
      "amount": "600000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "153750.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "401625.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "CARRIED_INTEREST",
        "amount": {
          "amount": "44625.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-nws-1",
    "date": "2026-04-15",
    "fund_entity_id": "nw-spv-falcon",
    "distribution_number": 1,
    "amount": {
      "amount": "12500000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "5000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "6000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      },
      {
        "distribution_type": "CARRIED_INTEREST",
        "amount": {
          "amount": "1500000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-falcon"
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-hp-iv-1",
    "date": "2026-03-02",
    "fund_entity_id": "hp-fund-iv",
    "distribution_number": 1,
    "amount": {
      "amount": "269500000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "142506250.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "54699910.82",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "49663526.68",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "CATCH_UP",
        "amount": {
          "amount": "12062294.38",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "CARRIED_INTEREST",
        "amount": {
          "amount": "10568018.12",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-hpc-1",
    "date": "2026-03-04",
    "fund_entity_id": "hp-cayman",
    "distribution_number": 1,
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
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-hpl-1",
    "date": "2026-03-02",
    "fund_entity_id": "hp-lux",
    "distribution_number": 1,
    "amount": {
      "amount": "56000000.00",
      "currency": "EUR"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "30400000.00",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "PREFERRED_RETURN",
        "amount": {
          "amount": "11794607.44",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "8685392.56",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "CATCH_UP",
        "amount": {
          "amount": "2948651.86",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "CARRIED_INTEREST",
        "amount": {
          "amount": "2171348.14",
          "currency": "EUR"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  },
  {
    "object_type": "TX_FUND_DISTRIBUTION",
    "id": "dist-hpx-1",
    "date": "2026-03-02",
    "fund_entity_id": "hp-coinvest",
    "distribution_number": 1,
    "amount": {
      "amount": "140000000.00",
      "currency": "USD"
    },
    "components": [
      {
        "distribution_type": "RETURN_OF_CAPITAL",
        "amount": {
          "amount": "40000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      },
      {
        "distribution_type": "RESIDUAL_PROFIT",
        "amount": {
          "amount": "100000000.00",
          "currency": "USD"
        },
        "portfolio_investment_id": "pi-atlas"
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
