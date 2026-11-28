### Object - Fund Entity

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/FundEntity.schema.json`

**Description:** _Object describing a legal vehicle in a private fund structure (e.g. a main fund, parallel fund, feeder, AIV, blocker, general partner or management company) and its relationships to the other vehicles in the structure_

**Data Type:** `OCF Object - FUND_ENTITY`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property                         | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Description                                                                                                                                                                                                         | Required   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                               | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Identifier for the object                                                                                                                                                                                           | `REQUIRED` |
| comments                         | [`STRING`]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Unstructured text comments related to and stored for the object                                                                                                                                                     | -          |
| object_type                      | **Constant:** `FUND_ENTITY`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Object type field                                                                                                                                                                                                   | `REQUIRED` |
| legal_name                       | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Legal name of the vehicle                                                                                                                                                                                           | `REQUIRED` |
| short_name                       | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Short or marketing name of the vehicle                                                                                                                                                                              | -          |
| entity_type                      | `Enum - Fund Entity Type`</br></br>_Description:_ Enumeration of the roles a legal vehicle can play in a private fund structure:</br>- MAIN_FUND: the primary pooled investment vehicle of a fund program (e.g. a Delaware limited partnership)</br>- PARALLEL_FUND: a vehicle that invests side-by-side with the main fund, generally pro rata to commitments, for investors with particular tax, regulatory or currency needs</br>- FEEDER_FUND: a vehicle that aggregates its investors' capital and invests it into another vehicle in the structure (typically a master or main fund)</br>- MASTER_FUND: a vehicle that receives capital from one or more feeder funds and makes the investments</br>- ALTERNATIVE_INVESTMENT_VEHICLE: a vehicle formed to make or hold particular investments outside the main fund for legal, tax or regulatory reasons (an AIV)</br>- BLOCKER: an entity, usually taxed as a corporation, interposed to block particular income (e.g. ECI or UBTI) from flowing through to particular investors</br>- CO_INVESTMENT_VEHICLE: a vehicle through which investors co-invest alongside the fund in a particular investment</br>- SPECIAL_PURPOSE_VEHICLE: a single-asset vehicle syndicated to investors (e.g. a venture SPV)</br>- CONTINUATION_FUND: a vehicle formed to acquire one or more assets from an existing fund in a GP-led secondary transaction</br>- EMPLOYEE_FUND: a vehicle through which the sponsor's personnel invest (e.g. an executive, employee or GP commitment fund)</br>- CARRY_VEHICLE: a vehicle that receives carried interest and allocates it among the sponsor's investment professionals</br>- GENERAL_PARTNER: the general partner, managing member or equivalent controlling entity of a fund vehicle</br>- MANAGEMENT_COMPANY: the investment manager or adviser that receives management fees</br>- OTHER: any other vehicle</br></br>**ONE OF:** </br>&bull; MAIN_FUND </br>&bull; PARALLEL_FUND </br>&bull; FEEDER_FUND </br>&bull; MASTER_FUND </br>&bull; ALTERNATIVE_INVESTMENT_VEHICLE </br>&bull; BLOCKER </br>&bull; CO_INVESTMENT_VEHICLE </br>&bull; SPECIAL_PURPOSE_VEHICLE </br>&bull; CONTINUATION_FUND </br>&bull; EMPLOYEE_FUND </br>&bull; CARRY_VEHICLE </br>&bull; GENERAL_PARTNER </br>&bull; MANAGEMENT_COMPANY </br>&bull; OTHER | Role of the vehicle in the fund structure                                                                                                                                                                           | `REQUIRED` |
| legal_form                       | `Enum - Fund Legal Form Type`</br></br>_Description:_ Enumeration of the broad legal forms of fund vehicles. Use the entity's `legal_form_text` for the jurisdiction-specific form (e.g. Cayman Islands exempted limited partnership, Luxembourg SCSp)</br></br>**ONE OF:** </br>&bull; LIMITED_PARTNERSHIP </br>&bull; LIMITED_LIABILITY_COMPANY </br>&bull; CORPORATION </br>&bull; TRUST </br>&bull; OTHER                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Broad legal form of the vehicle                                                                                                                                                                                     | `REQUIRED` |
| legal_form_text                  | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Jurisdiction-specific legal form (e.g. Cayman Islands exempted limited partnership)                                                                                                                                 | -          |
| formation_date                   | [schema/types/Date](../types/Date.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Date of formation                                                                                                                                                                                                   | -          |
| country_of_formation             | [schema/types/CountryCode](../types/CountryCode.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | The country where the vehicle was legally formed (ISO 3166-1 alpha-2)                                                                                                                                               | `REQUIRED` |
| country_subdivision_of_formation | [schema/types/CountrySubdivisionCode](../types/CountrySubdivisionCode.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | The state, province, or subdivision where the vehicle was legally formed                                                                                                                                            | -          |
| tax_classification               | `Enum - Fund Tax Classification Type`</br></br>_Description:_ Enumeration of how a fund vehicle is classified for income tax purposes in its primary tax jurisdiction</br></br>**ONE OF:** </br>&bull; PARTNERSHIP </br>&bull; CORPORATION </br>&bull; DISREGARDED_ENTITY </br>&bull; OTHER                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Income tax classification of the vehicle                                                                                                                                                                            | -          |
| tax_ids                          | [ [schema/types/TaxID](../types/TaxID.md) ]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | The tax ids for this vehicle                                                                                                                                                                                        | -          |
| address                          | [schema/types/Address](../types/Address.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Registered or principal office address of the vehicle                                                                                                                                                               | -          |
| base_currency                    | [schema/types/CurrencyCode](../types/CurrencyCode.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Base (functional and reporting) currency of the vehicle                                                                                                                                                             | -          |
| relationships                    | [ [schema/types/FundEntityRelationship](../types/FundEntityRelationship.md) ]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Relationships from this vehicle to other vehicles in the structure                                                                                                                                                  | -          |
| stakeholder_id                   | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Identifier of the Stakeholder object that represents this vehicle when it holds interests in another vehicle of the structure (e.g. a feeder fund's interest in its master fund, or the general partner's interest) | -          |
| fund_terms                       | [schema/types/FundTerms](../types/FundTerms.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Fundraising and lifecycle terms, for investing vehicles                                                                                                                                                             | -          |
| regulatory_exemptions            | [ [schema/types/SecurityExemption](../types/SecurityExemption.md) ]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Securities, investment company and adviser law exemptions the vehicle relies on (e.g. US Investment Company Act section 3(c)(7))                                                                                    | -          |

**Source Code:** [schema/objects/FundEntity](../../../../schema/objects/FundEntity.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FUND_ENTITY",
    "id": "nw-mgmt",
    "legal_name": "Northwind Ventures Management, LLC",
    "short_name": "Northwind Ventures",
    "entity_type": "MANAGEMENT_COMPANY",
    "legal_form": "LIMITED_LIABILITY_COMPANY",
    "formation_date": "2016-05-02",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "nw-fund-ii"
      },
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "nw-founders-ii"
      },
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "nw-spv-falcon"
      }
    ],
    "regulatory_exemptions": [
      {
        "description": "Investment Advisers Act of 1940 Rule 203(l)-1 (venture capital fund adviser exemption)",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "nw-gp",
    "legal_name": "Northwind Ventures Partners II, LLC",
    "entity_type": "GENERAL_PARTNER",
    "legal_form": "LIMITED_LIABILITY_COMPANY",
    "formation_date": "2022-11-01",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "nw-fund-ii"
      },
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "nw-founders-ii"
      },
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "nw-spv-falcon"
      }
    ],
    "stakeholder_id": "sh-nw-gp",
    "comments": [
      "Receives carried interest from each Northwind vehicle and allocates it to its members as carried interest points."
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "nw-fund-ii",
    "legal_name": "Northwind Ventures Fund II, L.P.",
    "short_name": "Fund II",
    "entity_type": "MAIN_FUND",
    "legal_form": "LIMITED_PARTNERSHIP",
    "formation_date": "2022-11-01",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "fund_terms": {
      "strategy": "VENTURE_CAPITAL",
      "vintage_year": 2023,
      "target_commitments": {
        "amount": "150000000.00",
        "currency": "USD"
      },
      "hard_cap": {
        "amount": "200000000.00",
        "currency": "USD"
      },
      "minimum_commitment": {
        "amount": "1000000.00",
        "currency": "USD"
      },
      "gp_commitment_amount": {
        "amount": "2000000.00",
        "currency": "USD"
      },
      "final_closing_deadline": {
        "length": 12,
        "period_type": "MONTHS",
        "measured_from": "INITIAL_CLOSING"
      },
      "investment_period": {
        "length": 5,
        "period_type": "YEARS",
        "measured_from": "INITIAL_CLOSING"
      },
      "term": {
        "length": 10,
        "period_type": "YEARS",
        "measured_from": "INITIAL_CLOSING"
      },
      "term_extensions": [
        {
          "length": 1,
          "period_type": "YEARS",
          "consent": "GENERAL_PARTNER_DISCRETION"
        },
        {
          "length": 1,
          "period_type": "YEARS",
          "consent": "ADVISORY_COMMITTEE_CONSENT"
        }
      ],
      "recycling_cap_percentage": "0.2",
      "organizational_expense_cap": {
        "amount": "750000.00",
        "currency": "USD"
      },
      "key_person_stakeholder_ids": [
        "sh-alice",
        "sh-ben"
      ]
    },
    "regulatory_exemptions": [
      {
        "description": "Investment Company Act of 1940 Section 3(c)(7)",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "nw-founders-ii",
    "legal_name": "Northwind Ventures Founders Fund II, L.P.",
    "short_name": "Founders Fund II",
    "entity_type": "PARALLEL_FUND",
    "legal_form": "LIMITED_PARTNERSHIP",
    "formation_date": "2022-11-01",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "PARALLEL_TO",
        "related_fund_entity_id": "nw-fund-ii"
      }
    ],
    "fund_terms": {
      "strategy": "VENTURE_CAPITAL",
      "vintage_year": 2023,
      "minimum_commitment": {
        "amount": "250000.00",
        "currency": "USD"
      }
    },
    "regulatory_exemptions": [
      {
        "description": "Investment Company Act of 1940 Section 3(c)(1)",
        "jurisdiction": "US"
      }
    ],
    "comments": [
      "Entrepreneurs' fund for portfolio founders and friends of the firm; invests side-by-side with Fund II on reduced economics."
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "nw-spv-falcon",
    "legal_name": "Northwind Falcon Opportunity SPV, LLC",
    "entity_type": "SPECIAL_PURPOSE_VEHICLE",
    "legal_form": "LIMITED_LIABILITY_COMPANY",
    "formation_date": "2024-04-10",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "CO_INVESTMENT_VEHICLE_OF",
        "related_fund_entity_id": "nw-fund-ii"
      }
    ],
    "fund_terms": {
      "strategy": "CO_INVESTMENT",
      "vintage_year": 2024
    }
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "hp-mgmt",
    "legal_name": "Harbor Point Capital Management LP",
    "short_name": "Harbor Point Capital",
    "entity_type": "MANAGEMENT_COMPANY",
    "legal_form": "LIMITED_PARTNERSHIP",
    "formation_date": "2009-03-02",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "hp-fund-iv"
      },
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "hp-lux"
      },
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "hp-cayman"
      },
      {
        "relationship_type": "INVESTMENT_MANAGER_OF",
        "related_fund_entity_id": "hp-coinvest"
      }
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "hp-ugp",
    "legal_name": "Harbor Point Capital GP IV Ltd.",
    "entity_type": "GENERAL_PARTNER",
    "legal_form": "CORPORATION",
    "legal_form_text": "Cayman Islands exempted company",
    "formation_date": "2020-09-14",
    "country_of_formation": "KY",
    "tax_classification": "DISREGARDED_ENTITY",
    "relationships": [
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-gp"
      }
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "hp-gp",
    "legal_name": "Harbor Point Capital GP IV, L.P.",
    "entity_type": "GENERAL_PARTNER",
    "legal_form": "LIMITED_PARTNERSHIP",
    "legal_form_text": "Cayman Islands exempted limited partnership",
    "formation_date": "2020-09-14",
    "country_of_formation": "KY",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "relationships": [
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-fund-iv"
      },
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-cayman"
      },
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-coinvest"
      },
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-carry"
      }
    ],
    "stakeholder_id": "sh-hp-gp"
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "hp-lux-gp",
    "legal_name": "Harbor Point IV GP S.à r.l.",
    "entity_type": "GENERAL_PARTNER",
    "legal_form": "LIMITED_LIABILITY_COMPANY",
    "legal_form_text": "Luxembourg société à responsabilité limitée",
    "formation_date": "2020-10-01",
    "country_of_formation": "LU",
    "tax_classification": "CORPORATION",
    "base_currency": "EUR",
    "relationships": [
      {
        "relationship_type": "GENERAL_PARTNER_OF",
        "related_fund_entity_id": "hp-lux"
      }
    ]
  },
  {
    "object_type": "FUND_ENTITY",
    "id": "hp-fund-iv",
    "legal_name": "Harbor Point Capital Partners IV, L.P.",
    "short_name": "Fund IV",
    "entity_type": "MAIN_FUND",
    "legal_form": "LIMITED_PARTNERSHIP",
    "formation_date": "2020-09-14",
    "country_of_formation": "US",
    "country_subdivision_of_formation": "DE",
    "tax_classification": "PARTNERSHIP",
    "base_currency": "USD",
    "fund_terms": {
      "strategy": "BUYOUT",
      "vintage_year": 2021,
      "target_commitments": {
        "amount": "500000000.00",
        "currency": "USD"
      },
      "hard_cap": {
        "amount": "600000000.00",
        "currency": "USD"
      },
      "minimum_commitment": {
        "amount": "5000000.00",
        "currency": "USD"
      },
      "gp_commitment_percentage": "0.01",
      "final_closing_deadline": {
        "length": 18,
        "period_type": "MONTHS",
        "measured_from": "INITIAL_CLOSING"
      },
      "investment_period": {
        "length": 5,
        "period_type": "YEARS",
        "measured_from": "INITIAL_CLOSING",
        "end_date": "2026-02-01"
      },
      "term": {
        "length": 10,
        "period_type": "YEARS",
        "measured_from": "FINAL_CLOSING"
      },
      "term_extensions": [
        {
          "length": 1,
          "period_type": "YEARS",
          "consent": "GENERAL_PARTNER_DISCRETION"
        },
        {
          "length": 1,
          "period_type": "YEARS",
          "consent": "ADVISORY_COMMITTEE_CONSENT"
        }
      ],
      "recycling_cap_percentage": "0.15",
      "organizational_expense_cap": {
        "amount": "3000000.00",
        "currency": "USD"
      },
      "key_person_stakeholder_ids": [
        "sh-dana",
        "sh-eli"
      ]
    },
    "regulatory_exemptions": [
      {
        "description": "Investment Company Act of 1940 Section 3(c)(7)",
        "jurisdiction": "US"
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
