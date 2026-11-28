### Type - Fund Term Extension

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/FundTermExtension.schema.json`

_Type representation of one permitted extension of a fund vehicle's term_

**Data Type:** `OCF TYPE`

**Properties:**

| Property    | Type                                                                                                                                                                                                                                                                                                        | Description                                     | Required   |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------- |
| length      | `INTEGER`                                                                                                                                                                                                                                                                                                   | Length of the extension, in `period_type` units | `REQUIRED` |
| period_type | `Enum - Period Type`</br></br>_Description:_ Enumeration of time period types</br></br>**ONE OF:** </br>&bull; DAYS </br>&bull; MONTHS </br>&bull; YEARS                                                                                                                                                    | Unit of the extension length                    | `REQUIRED` |
| consent     | `Enum - Fund Consent Type`</br></br>_Description:_ Enumeration of the approval required for (or given to) a fund action, e.g. a term extension</br></br>**ONE OF:** </br>&bull; GENERAL_PARTNER_DISCRETION </br>&bull; ADVISORY_COMMITTEE_CONSENT </br>&bull; LIMITED_PARTNER_CONSENT </br>&bull; AUTOMATIC | Approval required for the extension             | `REQUIRED` |

**Source Code:** [schema/types/FundTermExtension](../../../../schema/types/FundTermExtension.schema.json)

Copyright © 2026 Open Cap Table Coalition.
