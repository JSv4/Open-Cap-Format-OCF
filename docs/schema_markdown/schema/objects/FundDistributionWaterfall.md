### Object - Fund Distribution Waterfall

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/FundDistributionWaterfall.schema.json`

**Description:** _Object describing how distributable proceeds attributable to an investor interest are divided between the investor and the general partner (or carry vehicle). Tiers are applied in array order_

**Data Type:** `OCF Object - FUND_DISTRIBUTION_WATERFALL`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Description                                                                                                               | Required   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------- |
| id                                        | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Identifier for the object                                                                                                 | `REQUIRED` |
| comments                                  | [`STRING`]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Unstructured text comments related to and stored for the object                                                           | -          |
| object_type                               | **Constant:** `FUND_DISTRIBUTION_WATERFALL`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Object type field                                                                                                         | `REQUIRED` |
| name                                      | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Name of the waterfall (e.g. Main Fund Waterfall)                                                                          | `REQUIRED` |
| waterfall_type                            | `Enum - Fund Waterfall Type`</br></br>_Description:_ Enumeration of distribution waterfall styles: WHOLE_FUND ("European" - carried interest is paid only after investors receive their aggregate contributed capital and any preferred return) or DEAL_BY_DEAL ("American" - carried interest is paid as each investment is realized, after returning capital attributable to realized investments)</br></br>**ONE OF:** </br>&bull; WHOLE_FUND </br>&bull; DEAL_BY_DEAL                                                                                                                                      | Whole-fund (European) or deal-by-deal (American) waterfall                                                                | `REQUIRED` |
| tiers                                     | **Array of ONE OF the Following Types/Objs:**</br>&bull; [schema/types/waterfall_tiers/ReturnOfCapitalTier](../types/waterfall_tiers/ReturnOfCapitalTier.md)</br>&bull;[schema/types/waterfall_tiers/PreferredReturnTier](../types/waterfall_tiers/PreferredReturnTier.md)</br>&bull;[schema/types/waterfall_tiers/CatchUpTier](../types/waterfall_tiers/CatchUpTier.md)</br>&bull;[schema/types/waterfall_tiers/CarriedInterestSplitTier](../types/waterfall_tiers/CarriedInterestSplitTier.md)</br>&bull;[schema/types/waterfall_tiers/CustomWaterfallTier](../types/waterfall_tiers/CustomWaterfallTier.md) | Tiers of the waterfall, applied in order                                                                                  | `REQUIRED` |
| clawback                                  | [schema/types/FundClawbackTerms](../types/FundClawbackTerms.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | General partner clawback terms                                                                                            | -          |
| carried_interest_recipient_fund_entity_id | `STRING`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Identifier of the FundEntity (general partner or carry vehicle) that receives catch-up and carried interest distributions | -          |

**Source Code:** [schema/objects/FundDistributionWaterfall](../../../../schema/objects/FundDistributionWaterfall.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FUND_DISTRIBUTION_WATERFALL",
    "id": "wf-nw-ii",
    "name": "Fund II Waterfall",
    "waterfall_type": "WHOLE_FUND",
    "tiers": [
      {
        "type": "RETURN_OF_CAPITAL",
        "basis": "ALL_CONTRIBUTED_CAPITAL",
        "includes_fees_and_expenses": true
      },
      {
        "type": "CARRIED_INTEREST_SPLIT",
        "carried_interest_percentage": "0.2",
        "ceiling": {
          "metric": "MULTIPLE_OF_CONTRIBUTED_CAPITAL",
          "value": "3"
        },
        "description": "80% to the Limited Partner and 20% to the General Partner until the Limited Partner has received distributions equal to three times its Capital Contributions"
      },
      {
        "type": "CARRIED_INTEREST_SPLIT",
        "carried_interest_percentage": "0.25",
        "description": "Thereafter, 75% to the Limited Partner and 25% to the General Partner"
      }
    ],
    "clawback": {
      "applies": true,
      "guarantee_type": "SEVERAL",
      "net_of_taxes": true,
      "interim_clawback": false
    },
    "carried_interest_recipient_fund_entity_id": "nw-gp"
  },
  {
    "object_type": "FUND_DISTRIBUTION_WATERFALL",
    "id": "wf-nw-founders",
    "name": "Founders Fund II Waterfall",
    "waterfall_type": "WHOLE_FUND",
    "tiers": [
      {
        "type": "RETURN_OF_CAPITAL",
        "basis": "ALL_CONTRIBUTED_CAPITAL",
        "includes_fees_and_expenses": true
      },
      {
        "type": "CARRIED_INTEREST_SPLIT",
        "carried_interest_percentage": "0.1"
      }
    ],
    "clawback": {
      "applies": true,
      "guarantee_type": "SEVERAL",
      "net_of_taxes": true,
      "interim_clawback": false
    },
    "carried_interest_recipient_fund_entity_id": "nw-gp"
  },
  {
    "object_type": "FUND_DISTRIBUTION_WATERFALL",
    "id": "wf-nw-spv",
    "name": "Falcon SPV Waterfall",
    "waterfall_type": "DEAL_BY_DEAL",
    "tiers": [
      {
        "type": "RETURN_OF_CAPITAL",
        "basis": "REALIZED_INVESTMENT_CAPITAL",
        "includes_fees_and_expenses": true
      },
      {
        "type": "CARRIED_INTEREST_SPLIT",
        "carried_interest_percentage": "0.2"
      }
    ],
    "carried_interest_recipient_fund_entity_id": "nw-gp"
  },
  {
    "object_type": "FUND_DISTRIBUTION_WATERFALL",
    "id": "wf-hp-iv",
    "name": "Fund IV Waterfall",
    "waterfall_type": "WHOLE_FUND",
    "tiers": [
      {
        "type": "RETURN_OF_CAPITAL",
        "basis": "ALL_CONTRIBUTED_CAPITAL",
        "includes_fees_and_expenses": true
      },
      {
        "type": "PREFERRED_RETURN",
        "rate": "0.08",
        "compounding_type": "COMPOUNDING",
        "compounding_period": "ANNUAL",
        "day_count_convention": "ACTUAL_365",
        "description": "An 8% per annum return, compounded annually, on unreturned Capital Contributions from the date each was made"
      },
      {
        "type": "CATCH_UP",
        "general_partner_percentage": "1",
        "target_carried_interest_percentage": "0.2"
      },
      {
        "type": "CARRIED_INTEREST_SPLIT",
        "carried_interest_percentage": "0.2"
      }
    ],
    "clawback": {
      "applies": true,
      "guarantee_type": "SEVERAL",
      "net_of_taxes": true,
      "interim_clawback": false,
      "escrow_percentage": "0.1"
    },
    "carried_interest_recipient_fund_entity_id": "hp-carry"
  }
]
```

Copyright © 2026 Open Cap Table Coalition.
