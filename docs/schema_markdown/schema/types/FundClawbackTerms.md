### Type - Fund Clawback Terms

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/FundClawbackTerms.schema.json`

_Type representation of the general partner clawback, which requires the return of carried interest distributions in excess of the agreed carried interest share_

**Data Type:** `OCF TYPE`

**Properties:**

| Property          | Type                                                                                                                                                                                                                                                  | Description                                                                   | Required   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------- |
| applies           | `BOOLEAN`                                                                                                                                                                                                                                             | True if the general partner is subject to a clawback                          | `REQUIRED` |
| guarantee_type    | `Enum - Fund Clawback Guarantee Type`</br></br>_Description:_ Enumeration of how the sponsor's principals guarantee the general partner's clawback obligation</br></br>**ONE OF:** </br>&bull; NONE </br>&bull; SEVERAL </br>&bull; JOINT_AND_SEVERAL | How the sponsor's principals guarantee the clawback                           | -          |
| net_of_taxes      | `BOOLEAN`                                                                                                                                                                                                                                             | True if the clawback is limited to carried interest received net of taxes     | -          |
| interim_clawback  | `BOOLEAN`                                                                                                                                                                                                                                             | True if the clawback is tested before the end of the vehicle's term           | -          |
| escrow_percentage | [schema/types/Percentage](./Percentage.md)                                                                                                                                                                                                            | Share of carried interest distributions held in escrow to secure the clawback | -          |

**Source Code:** [schema/types/FundClawbackTerms](../../../../schema/types/FundClawbackTerms.schema.json)

Copyright © 2026 Open Cap Table Coalition.
