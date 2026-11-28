### Object - Fund Interest Class

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/FundInterestClass.schema.json`

**Description:** _Object describing a class of interests issued by a fund vehicle (e.g. Class A limited partner interests, the general partner interest, or carried interest points) and the economic terms common to that class_

**Data Type:** `OCF Object - FUND_INTEREST_CLASS`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Description                                                                                                                                                 | Required   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                        | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Identifier for the object                                                                                                                                   | `REQUIRED` |
| comments                  | [`STRING`]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Unstructured text comments related to and stored for the object                                                                                             | -          |
| object_type               | **Constant:** `FUND_INTEREST_CLASS`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Object type field                                                                                                                                           | `REQUIRED` |
| fund_entity_id            | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Identifier of the FundEntity that issues interests of this class                                                                                            | `REQUIRED` |
| name                      | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Name of the class (e.g. Class A Limited Partner Interests)                                                                                                  | `REQUIRED` |
| class_type                | `Enum - Fund Interest Class Type`</br></br>_Description:_ Enumeration of the economic character of a class of fund interests:</br>- LIMITED_PARTNER: a passive investor interest (limited partner interest, non-managing member interest, or fund shares)</br>- GENERAL_PARTNER: the managing interest held by the general partner or managing member, including its capital commitment</br>- CARRIED_INTEREST: an interest whose economics are carried interest, e.g. a special limited partner interest in a fund or carry points in a carry vehicle</br>- OTHER: any other class of interest</br></br>**ONE OF:** </br>&bull; LIMITED_PARTNER </br>&bull; GENERAL_PARTNER </br>&bull; CARRIED_INTEREST </br>&bull; OTHER | Economic character of the class                                                                                                                             | `REQUIRED` |
| currency                  | [schema/types/CurrencyCode](../types/CurrencyCode.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Currency in which commitments, contributions and distributions of the class are denominated                                                                 | `REQUIRED` |
| quantity_unit             | `Enum - Fund Interest Quantity Unit Type`</br></br>_Description:_ Enumeration of how the optional `quantity` of a fund interest is denominated: UNITS (LLC or unit trust units), SHARES (shares of a corporate fund) or POINTS (carried interest points out of the class's `authorized_quantity`)</br></br>**ONE OF:** </br>&bull; UNITS </br>&bull; SHARES </br>&bull; POINTS                                                                                                                                                                                                                                                                                                                                              | How the optional `quantity` of interests in this class is denominated                                                                                       | -          |
| authorized_quantity       | [schema/types/Numeric](../types/Numeric.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Total units, shares or points authorized for the class (e.g. 100 carry points)                                                                              | -          |
| minimum_commitment        | [schema/types/Monetary](../types/Monetary.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Minimum commitment for an interest of this class, subject to waiver                                                                                         | -          |
| management_fee_terms      | [schema/types/ManagementFeeTerms](../types/ManagementFeeTerms.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Management fee terms of the class. If absent, the class does not bear management fees                                                                       | -          |
| distribution_waterfall_id | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Identifier of the FundDistributionWaterfall that governs distributions on this class. If absent, distributions are made to holders without carried interest | -          |

**Source Code:** [schema/objects/FundInterestClass](../../../../schema/objects/FundInterestClass.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-nw-ii-lp",
    "fund_entity_id": "nw-fund-ii",
    "name": "Limited Partner Interests",
    "class_type": "LIMITED_PARTNER",
    "currency": "USD",
    "minimum_commitment": {
      "amount": "1000000.00",
      "currency": "USD"
    },
    "management_fee_terms": {
      "periods": [
        {
          "rate": "0.025",
          "basis": "COMMITTED_CAPITAL",
          "starts_on": "INITIAL_CLOSING"
        },
        {
          "rate": "0.0225",
          "basis": "COMMITTED_CAPITAL",
          "starts_on": "INVESTMENT_PERIOD_END",
          "annual_rate_reduction": "0.0025"
        }
      ],
      "payment_frequency": "QUARTERLY",
      "paid_in_advance": true,
      "offset_percentage": "1"
    },
    "distribution_waterfall_id": "wf-nw-ii"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-nw-ii-gp",
    "fund_entity_id": "nw-fund-ii",
    "name": "General Partner Interest",
    "class_type": "GENERAL_PARTNER",
    "currency": "USD"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-nw-founders-lp",
    "fund_entity_id": "nw-founders-ii",
    "name": "Limited Partner Interests",
    "class_type": "LIMITED_PARTNER",
    "currency": "USD",
    "minimum_commitment": {
      "amount": "250000.00",
      "currency": "USD"
    },
    "management_fee_terms": {
      "periods": [
        {
          "rate": "0.01",
          "basis": "COMMITTED_CAPITAL",
          "starts_on": "INITIAL_CLOSING"
        }
      ],
      "payment_frequency": "QUARTERLY",
      "paid_in_advance": true
    },
    "distribution_waterfall_id": "wf-nw-founders"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-nw-founders-gp",
    "fund_entity_id": "nw-founders-ii",
    "name": "General Partner Interest",
    "class_type": "GENERAL_PARTNER",
    "currency": "USD"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-nw-spv-units",
    "fund_entity_id": "nw-spv-falcon",
    "name": "Class A Units",
    "class_type": "LIMITED_PARTNER",
    "currency": "USD",
    "quantity_unit": "UNITS",
    "authorized_quantity": "10000000",
    "distribution_waterfall_id": "wf-nw-spv"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-hp-iv-lp",
    "fund_entity_id": "hp-fund-iv",
    "name": "Limited Partner Interests",
    "class_type": "LIMITED_PARTNER",
    "currency": "USD",
    "minimum_commitment": {
      "amount": "5000000.00",
      "currency": "USD"
    },
    "management_fee_terms": {
      "periods": [
        {
          "rate": "0.02",
          "basis": "COMMITTED_CAPITAL",
          "starts_on": "INITIAL_CLOSING"
        },
        {
          "rate": "0.015",
          "basis": "INVESTED_CAPITAL",
          "starts_on": "INVESTMENT_PERIOD_END"
        }
      ],
      "payment_frequency": "QUARTERLY",
      "paid_in_advance": true,
      "offset_percentage": "1"
    },
    "distribution_waterfall_id": "wf-hp-iv"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-hp-iv-gp",
    "fund_entity_id": "hp-fund-iv",
    "name": "General Partner Interest",
    "class_type": "GENERAL_PARTNER",
    "currency": "USD"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-hp-iv-slp",
    "fund_entity_id": "hp-fund-iv",
    "name": "Special Limited Partner Interest",
    "class_type": "CARRIED_INTEREST",
    "currency": "USD"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-hp-lux-lp",
    "fund_entity_id": "hp-lux",
    "name": "Limited Partner Interests",
    "class_type": "LIMITED_PARTNER",
    "currency": "EUR",
    "minimum_commitment": {
      "amount": "5000000.00",
      "currency": "EUR"
    },
    "management_fee_terms": {
      "periods": [
        {
          "rate": "0.02",
          "basis": "COMMITTED_CAPITAL",
          "starts_on": "INITIAL_CLOSING"
        },
        {
          "rate": "0.015",
          "basis": "INVESTED_CAPITAL",
          "starts_on": "INVESTMENT_PERIOD_END"
        }
      ],
      "payment_frequency": "QUARTERLY",
      "paid_in_advance": true,
      "offset_percentage": "1"
    },
    "distribution_waterfall_id": "wf-hp-iv"
  },
  {
    "object_type": "FUND_INTEREST_CLASS",
    "id": "cls-hp-lux-slp",
    "fund_entity_id": "hp-lux",
    "name": "Special Limited Partner Interest",
    "class_type": "CARRIED_INTEREST",
    "currency": "EUR"
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
