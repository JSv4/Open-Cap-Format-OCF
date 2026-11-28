### Object - Financing

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/objects/Financing.schema.json`

**Description:** _Object describing a financing_

**Data Type:** `OCF Object - FINANCING`

**Composed From:**

- [schema/primitives/objects/Object](../primitives/objects/Object.md)

**Properties:**

| Property     | Type                                                                                         | Description                                                     | Required   |
| ------------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---------- |
| id           | `STRING`                                                                                     | Identifier for the object                                       | `REQUIRED` |
| comments     | [`STRING`]                                                                                   | Unstructured text comments related to and stored for the object | -          |
| object_type  | **Constant:** `FINANCING`</br>_Defined in [schema/enums/ObjectType](../enums/ObjectType.md)_ | Object type field                                               | `REQUIRED` |
| name         | `STRING`                                                                                     | Name for the financing                                          | `REQUIRED` |
| issuance_ids | [`STRING`]                                                                                   | Array of issuance IDs associated with the financing             | `REQUIRED` |
| date         | [schema/types/Date](../types/Date.md)                                                        | Date on which the financing event occurred                      | `REQUIRED` |

**Source Code:** [schema/objects/Financing](../../../../schema/objects/Financing.schema.json)

**Examples:**

```json
[
  {
    "object_type": "FINANCING",
    "id": "5bfe12c6-f049-4216-9f94-5a75dc3aaee5",
    "name": "Series A Funding",
    "issuance_ids": [
      "test-stock-issuance-minimal"
    ],
    "date": "2024-02-15",
    "comments": [
      "Funding round led by Firm Y."
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-nw-1",
    "name": "Initial Closing",
    "date": "2023-03-15",
    "issuance_ids": [
      "iss-nw-lakeshore",
      "iss-nw-bayview",
      "iss-nw-meridian",
      "iss-nw-gp",
      "iss-nwf-priya",
      "iss-nwf-marcus",
      "iss-nwf-gp"
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-nw-2",
    "name": "Second Closing",
    "date": "2023-09-15",
    "issuance_ids": [
      "iss-nw-granite"
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-nws-1",
    "name": "Falcon SPV Closing",
    "date": "2024-05-01",
    "issuance_ids": [
      "iss-nws-meridian",
      "iss-nws-lakeshore",
      "iss-nws-mm"
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-hp-1",
    "name": "Initial Closing",
    "date": "2021-02-01",
    "issuance_ids": [
      "iss-hp-summit",
      "iss-hp-ironwood",
      "iss-hp-cayman",
      "iss-hp-gp",
      "iss-hp-iv-slp",
      "iss-hpc-kestrel",
      "iss-hpc-aurora",
      "iss-hpl-rheinland",
      "iss-hpl-slp"
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-hpx-1",
    "name": "Atlas Co-Investment Closing",
    "date": "2021-03-15",
    "issuance_ids": [
      "iss-hpx-ironwood",
      "iss-hpx-summit"
    ]
  },
  {
    "object_type": "FINANCING",
    "id": "close-hp-2",
    "name": "Final Closing",
    "date": "2021-08-02",
    "issuance_ids": [
      "iss-hp-harmon",
      "iss-hp-crestline",
      "iss-hpl-calder"
    ]
  }
]
```

Copyright © 2024 Open Cap Table Coalition.
