### Object - Fund Interest Issuance Transaction

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/transactions/issuance/FundInterestIssuance.schema.json`

**Description:** _Object describing the issuance of an interest in a fund vehicle to a stakeholder, typically the admission of an investor at a closing. The `date` is the date of admission_

**Data Type:** `OCF Object - TX_FUND_INTEREST_ISSUANCE`

**Composed From:**

- [schema/primitives/objects/Object](../../../primitives/objects/Object.md)
- [schema/primitives/objects/transactions/Transaction](../../../primitives/objects/transactions/Transaction.md)
- [schema/primitives/objects/transactions/SecurityTransaction](../../../primitives/objects/transactions/SecurityTransaction.md)
- [schema/primitives/objects/transactions/issuance/Issuance](../../../primitives/objects/transactions/issuance/Issuance.md)

**Properties:**

| Property                  | Type                                                                                                               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Required   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                        | `STRING`                                                                                                           | Identifier for the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `REQUIRED` |
| comments                  | [`STRING`]                                                                                                         | Unstructured text comments related to and stored for the object                                                                                                                                                                                                                                                                                                                                                                                                                                             | -          |
| object_type               | **Constant:** `TX_FUND_INTEREST_ISSUANCE`</br>_Defined in [schema/enums/ObjectType](../../../enums/ObjectType.md)_ | Object type field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `REQUIRED` |
| date                      | [schema/types/Date](../../../types/Date.md)                                                                        | Date on which the transaction occurred                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| security_id               | `STRING`                                                                                                           | Identifier for the security (stock, plan security, warrant, or convertible) by which it can be referenced by other transaction objects. Note that while this identifier is created with an issuance object, it should be different than the issuance object's `id` field which identifies the issuance transaction object itself. All future transactions on the security (e.g. acceptance, transfer, cancel, etc.) must reference this `security_id` to qualify which security the transaction applies to. | `REQUIRED` |
| custom_id                 | `STRING`                                                                                                           | A custom ID for this security (e.g. CN-1.)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `REQUIRED` |
| stakeholder_id            | `STRING`                                                                                                           | Identifier for the stakeholder that holds legal title to this security                                                                                                                                                                                                                                                                                                                                                                                                                                      | `REQUIRED` |
| board_approval_date       | [schema/types/Date](../../../types/Date.md)                                                                        | Date of board approval for the security                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | -          |
| stockholder_approval_date | [schema/types/Date](../../../types/Date.md)                                                                        | Date on which the stockholders approved the security                                                                                                                                                                                                                                                                                                                                                                                                                                                        | -          |
| consideration_text        | `STRING`                                                                                                           | Unstructured text description of consideration provided in exchange for security issuance                                                                                                                                                                                                                                                                                                                                                                                                                   | -          |
| security_law_exemptions   | [ [schema/types/SecurityExemption](../../../types/SecurityExemption.md) ]                                          | List of security law exemptions (and applicable jurisdictions) for this security                                                                                                                                                                                                                                                                                                                                                                                                                            | `REQUIRED` |
| fund_interest_class_id    | `STRING`                                                                                                           | Identifier of the FundInterestClass of this interest                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `REQUIRED` |
| commitment_amount         | [schema/types/Monetary](../../../types/Monetary.md)                                                                | Capital commitment of the interest. Use an amount of 0 for interests without a commitment (e.g. carry points)                                                                                                                                                                                                                                                                                                                                                                                               | `REQUIRED` |
| quantity                  | [schema/types/Numeric](../../../types/Numeric.md)                                                                  | Units, shares or points of the interest, as denominated by the class's `quantity_unit`                                                                                                                                                                                                                                                                                                                                                                                                                      | -          |
| investor_profile          | [schema/types/FundInvestorProfile](../../../types/FundInvestorProfile.md)                                          | Investor attributes represented in the subscription                                                                                                                                                                                                                                                                                                                                                                                                                                                         | -          |
| vesting_terms_id          | `STRING`                                                                                                           | Identifier of the VestingTerms to which this interest is subject (e.g. vesting of carry points). If not present, the interest is fully vested on issuance                                                                                                                                                                                                                                                                                                                                                   | -          |

**Source Code:** [schema/objects/transactions/issuance/FundInterestIssuance](../../../../../../schema/objects/transactions/issuance/FundInterestIssuance.schema.json)

**Examples:**

```json
[
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-nw-lakeshore",
    "security_id": "sec-nw-lakeshore",
    "custom_id": "LP-001",
    "date": "2023-03-15",
    "stakeholder_id": "sh-lakeshore",
    "fund_interest_class_id": "cls-nw-ii-lp",
    "commitment_amount": {
      "amount": "40000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "ENDOWMENT",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": true,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-nw-bayview",
    "security_id": "sec-nw-bayview",
    "custom_id": "LP-002",
    "date": "2023-03-15",
    "stakeholder_id": "sh-bayview",
    "fund_interest_class_id": "cls-nw-ii-lp",
    "commitment_amount": {
      "amount": "30000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "PUBLIC_PENSION",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": true,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-nw-meridian",
    "security_id": "sec-nw-meridian",
    "custom_id": "LP-003",
    "date": "2023-03-15",
    "stakeholder_id": "sh-meridian",
    "fund_interest_class_id": "cls-nw-ii-lp",
    "commitment_amount": {
      "amount": "28000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "FAMILY_OFFICE",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": false,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-nw-gp",
    "security_id": "sec-nw-ii-gp",
    "custom_id": "GP-1",
    "date": "2023-03-15",
    "stakeholder_id": "sh-nw-gp",
    "fund_interest_class_id": "cls-nw-ii-gp",
    "commitment_amount": {
      "amount": "2000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "SPONSOR",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": false,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-nwf-priya",
    "security_id": "sec-nwf-priya",
    "custom_id": "FLP-001",
    "date": "2023-03-15",
    "stakeholder_id": "sh-priya",
    "fund_interest_class_id": "cls-nw-founders-lp",
    "commitment_amount": {
      "amount": "1000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "HIGH_NET_WORTH_INDIVIDUAL",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": false,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-hp-summit",
    "security_id": "sec-hp-summit",
    "custom_id": "LP-001",
    "date": "2021-02-01",
    "stakeholder_id": "sh-summit",
    "fund_interest_class_id": "cls-hp-iv-lp",
    "commitment_amount": {
      "amount": "150000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "PUBLIC_PENSION",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": true,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-hp-ironwood",
    "security_id": "sec-hp-ironwood",
    "custom_id": "LP-002",
    "date": "2021-02-01",
    "stakeholder_id": "sh-ironwood",
    "fund_interest_class_id": "cls-hp-iv-lp",
    "commitment_amount": {
      "amount": "100000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "CORPORATE_PENSION",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": true,
      "is_tax_exempt": true,
      "tax_jurisdiction": "US"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-hp-cayman",
    "security_id": "sec-hp-cayman",
    "custom_id": "LP-003",
    "date": "2021-02-01",
    "stakeholder_id": "sh-hp-cayman",
    "fund_interest_class_id": "cls-hp-iv-lp",
    "commitment_amount": {
      "amount": "60000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "OTHER",
      "regulatory_statuses": [
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": false,
      "tax_jurisdiction": "KY"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-hp-gp",
    "security_id": "sec-hp-gp",
    "custom_id": "GP-1",
    "date": "2021-02-01",
    "stakeholder_id": "sh-hp-gp",
    "fund_interest_class_id": "cls-hp-iv-gp",
    "commitment_amount": {
      "amount": "5000000.00",
      "currency": "USD"
    },
    "investor_profile": {
      "investor_type": "SPONSOR",
      "regulatory_statuses": [
        "ACCREDITED_INVESTOR",
        "QUALIFIED_PURCHASER"
      ],
      "is_benefit_plan_investor": false,
      "is_tax_exempt": false,
      "tax_jurisdiction": "KY"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  },
  {
    "object_type": "TX_FUND_INTEREST_ISSUANCE",
    "id": "iss-hp-iv-slp",
    "security_id": "sec-hp-iv-slp",
    "custom_id": "SLP-1",
    "date": "2021-02-01",
    "stakeholder_id": "sh-hp-carry",
    "fund_interest_class_id": "cls-hp-iv-slp",
    "commitment_amount": {
      "amount": "0.00",
      "currency": "USD"
    },
    "security_law_exemptions": [
      {
        "description": "Rule 506(b) of Regulation D under the Securities Act of 1933",
        "jurisdiction": "US"
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
