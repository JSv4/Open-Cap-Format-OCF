### Object - Fund Side Letter

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/FundSideLetter.schema.json`

**Description:** _Object describing a side letter between one or more fund vehicles and an investor, and the provisions it grants_

**Data Type:** `OCF Object - FUND_SIDE_LETTER`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property        | Type                                                                                                | Description                                                                                                                                            | Required   |
| --------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| id              | `STRING`                                                                                            | Identifier for the object                                                                                                                              | `REQUIRED` |
| comments        | [`STRING`]                                                                                          | Unstructured text comments related to and stored for the object                                                                                        | -          |
| object_type     | **Constant:** `FUND_SIDE_LETTER`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_ | Object type field                                                                                                                                      | `REQUIRED` |
| stakeholder_id  | `STRING`                                                                                            | Identifier of the Stakeholder party to the side letter                                                                                                 | `REQUIRED` |
| fund_entity_ids | [`STRING`]                                                                                          | Identifiers of the FundEntity objects party to the side letter                                                                                         | `REQUIRED` |
| security_ids    | [`STRING`]                                                                                          | Identifiers of the specific fund interests the side letter applies to. If absent, it applies to all of the investor's interests in the listed vehicles | -          |
| date            | [schema/types/Date](../types/Date.md)                                                               | Date the side letter was executed                                                                                                                      | `REQUIRED` |
| provisions      | [ [schema/types/FundSideLetterProvision](../types/FundSideLetterProvision.md) ]                     | Provisions granted by the side letter                                                                                                                  | `REQUIRED` |

**Source Code:** [schema/objects/FundSideLetter](../../../../schema/objects/FundSideLetter.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FUND_SIDE_LETTER",
    "id": "sl-nw-lakeshore",
    "stakeholder_id": "sh-lakeshore",
    "fund_entity_ids": [
      "nw-fund-ii"
    ],
    "date": "2023-03-15",
    "provisions": [
      {
        "provision_type": "MANAGEMENT_FEE_DISCOUNT",
        "description": "Management fee of 2.25% per annum of commitments during the investment period in recognition of a $40,000,000 commitment.",
        "management_fee_rate": "0.0225"
      },
      {
        "provision_type": "ADVISORY_COMMITTEE_SEAT",
        "description": "The investor may appoint one member of the Limited Partner Advisory Committee."
      },
      {
        "provision_type": "MOST_FAVORED_NATION",
        "description": "The investor may elect the benefit of side letter provisions granted to investors with commitments equal to or less than its own."
      }
    ]
  },
  {
    "object_type": "FUND_SIDE_LETTER",
    "id": "sl-nw-granite",
    "stakeholder_id": "sh-granite",
    "fund_entity_ids": [
      "nw-fund-ii"
    ],
    "date": "2023-09-15",
    "provisions": [
      {
        "provision_type": "REGULATORY",
        "description": "The General Partner will use reasonable best efforts to ensure that benefit plan investors hold less than 25% of each class of interests in the Partnership, so that its assets are not plan assets under ERISA."
      }
    ]
  },
  {
    "object_type": "FUND_SIDE_LETTER",
    "id": "sl-hp-summit",
    "stakeholder_id": "sh-summit",
    "fund_entity_ids": [
      "hp-fund-iv"
    ],
    "date": "2021-02-01",
    "provisions": [
      {
        "provision_type": "MANAGEMENT_FEE_DISCOUNT",
        "description": "First-close anchor discount: management fee of 1.75% per annum during the investment period.",
        "management_fee_rate": "0.0175"
      },
      {
        "provision_type": "CARRIED_INTEREST_DISCOUNT",
        "description": "First-close anchor discount: carried interest of 15% (with a corresponding catch-up target).",
        "carried_interest_percentage": "0.15"
      },
      {
        "provision_type": "CO_INVESTMENT_RIGHTS",
        "description": "Priority co-investment allocation of up to $25,000,000 per transaction, without fee or carried interest."
      },
      {
        "provision_type": "ADVISORY_COMMITTEE_SEAT",
        "description": "The investor may appoint one member of the Limited Partner Advisory Committee."
      }
    ]
  },
  {
    "object_type": "FUND_SIDE_LETTER",
    "id": "sl-hp-ironwood",
    "stakeholder_id": "sh-ironwood",
    "fund_entity_ids": [
      "hp-fund-iv",
      "hp-coinvest"
    ],
    "date": "2021-02-01",
    "provisions": [
      {
        "provision_type": "REGULATORY",
        "description": "The General Partner will operate the Partnership so that it qualifies as a venture capital operating company (VCOC) under the ERISA plan asset regulations."
      },
      {
        "provision_type": "REPORTING",
        "description": "Quarterly ILPA-template fee and expense reporting."
      }
    ]
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
