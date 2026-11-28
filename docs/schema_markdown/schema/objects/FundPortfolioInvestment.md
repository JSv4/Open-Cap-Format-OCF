### Object - Fund Portfolio Investment

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/FundPortfolioInvestment.schema.json`

**Description:** _Object describing a portfolio investment made by one or more fund vehicles, linking the fund structure to the portfolio company's own OCF cap table_

**Data Type:** `OCF Object - FUND_PORTFOLIO_INVESTMENT`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property                     | Type                                                                                                         | Description                                                         | Required   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ---------- |
| id                           | `STRING`                                                                                                     | Identifier for the object                                           | `REQUIRED` |
| comments                     | [`STRING`]                                                                                                   | Unstructured text comments related to and stored for the object     | -          |
| object_type                  | **Constant:** `FUND_PORTFOLIO_INVESTMENT`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_ | Object type field                                                   | `REQUIRED` |
| name                         | `STRING`                                                                                                     | Name of the investment (e.g. a project name)                        | `REQUIRED` |
| portfolio_company_legal_name | `STRING`                                                                                                     | Legal name of the portfolio company                                 | `REQUIRED` |
| initial_investment_date      | [schema/types/Date](../types/Date.md)                                                                        | Date of the initial investment                                      | `REQUIRED` |
| participations               | [ [schema/types/FundPortfolioParticipation](../types/FundPortfolioParticipation.md) ]                        | Vehicles participating in the investment and their cost             | `REQUIRED` |
| ocf_reference                | [schema/types/ExternalOcfSecurityReference](../types/ExternalOcfSecurityReference.md)                        | Securities held, as recorded in the portfolio company's OCF package | -          |

**Source Code:** [schema/objects/FundPortfolioInvestment](../../../../schema/objects/FundPortfolioInvestment.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FUND_PORTFOLIO_INVESTMENT",
    "id": "pi-falcon",
    "name": "Falcon Robotics",
    "portfolio_company_legal_name": "Falcon Robotics, Inc.",
    "initial_investment_date": "2023-04-03",
    "participations": [
      {
        "fund_entity_id": "nw-fund-ii",
        "cost": {
          "amount": "10000000.00",
          "currency": "USD"
        }
      },
      {
        "fund_entity_id": "nw-founders-ii",
        "cost": {
          "amount": "150000.00",
          "currency": "USD"
        }
      },
      {
        "fund_entity_id": "nw-spv-falcon",
        "cost": {
          "amount": "5000000.00",
          "currency": "USD"
        }
      }
    ],
    "ocf_reference": {
      "issuer_id": "falcon-robotics-inc",
      "stakeholder_id": "northwind-ventures-fund-ii",
      "security_ids": [
        "falcon-seed-preferred-1",
        "falcon-series-a-preferred-4"
      ],
      "manifest_uri": "ocf://falcon-robotics/Manifest.ocf.json"
    }
  },
  {
    "object_type": "FUND_PORTFOLIO_INVESTMENT",
    "id": "pi-atlas",
    "name": "Project Atlas",
    "portfolio_company_legal_name": "Atlas Logistics Holdings, LLC",
    "initial_investment_date": "2021-03-15",
    "participations": [
      {
        "fund_entity_id": "hp-fund-iv",
        "cost": {
          "amount": "77000000.00",
          "currency": "USD"
        },
        "percentage": "0.5"
      },
      {
        "fund_entity_id": "hp-lux",
        "cost": {
          "amount": "16000000.00",
          "currency": "EUR"
        },
        "percentage": "0.24"
      },
      {
        "fund_entity_id": "hp-coinvest",
        "cost": {
          "amount": "40000000.00",
          "currency": "USD"
        },
        "percentage": "0.26"
      }
    ],
    "ocf_reference": {
      "issuer_id": "atlas-logistics-holdings",
      "stakeholder_id": "harbor-point-capital-partners-iv",
      "security_ids": [
        "atlas-class-a-units-1"
      ]
    }
  },
  {
    "object_type": "FUND_PORTFOLIO_INVESTMENT",
    "id": "pi-beacon",
    "name": "Project Beacon",
    "portfolio_company_legal_name": "Beacon Health Services, Inc.",
    "initial_investment_date": "2022-03-15",
    "participations": [
      {
        "fund_entity_id": "hp-fund-iv",
        "cost": {
          "amount": "57750000.00",
          "currency": "USD"
        }
      },
      {
        "fund_entity_id": "hp-lux",
        "cost": {
          "amount": "12000000.00",
          "currency": "EUR"
        }
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
