### Type - Fund Allocation Component

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/FundAllocationComponent.schema.json`

_Type representation of a single category of income, gain, loss, fee or expense allocated to a capital account_

**Data Type:** `OCF TYPE`

**Properties:**

| Property        | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Description                                                                                          | Required   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ---------- |
| allocation_type | `Enum - Fund Allocation Type`</br></br>_Description:_ Enumeration of the categories of income, gain, loss, fees and expenses allocated to a capital account. Positive amounts increase the capital account; negative amounts decrease it</br></br>**ONE OF:** </br>&bull; MANAGEMENT_FEE </br>&bull; MANAGEMENT_FEE_OFFSET </br>&bull; FUND_EXPENSES </br>&bull; ORGANIZATIONAL_EXPENSES </br>&bull; NET_INVESTMENT_INCOME </br>&bull; REALIZED_GAIN_LOSS </br>&bull; UNREALIZED_GAIN_LOSS </br>&bull; CARRIED_INTEREST_REALLOCATION </br>&bull; OTHER | Category of the allocation                                                                           | `REQUIRED` |
| amount          | [schema/types/Monetary](./Monetary.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Signed amount allocated: positive amounts increase the capital account, negative amounts decrease it | `REQUIRED` |

**Source Code:** [schema/types/FundAllocationComponent](../../../../schema/types/FundAllocationComponent.schema.json)

Copyright © 2026 Open Cap Table Coalition.
