### Type - External OCF Security Reference

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/types/ExternalOcfSecurityReference.schema.json`

_Type representation of a pointer to securities recorded in another OCF package, e.g. a portfolio company's cap table in which a fund vehicle is a stakeholder_

**Data Type:** `OCF TYPE`

**Properties:**

| Property       | Type       | Description                                                                            | Required   |
| -------------- | ---------- | -------------------------------------------------------------------------------------- | ---------- |
| issuer_id      | `STRING`   | Identifier of the Issuer object in the referenced OCF package                          | `REQUIRED` |
| stakeholder_id | `STRING`   | Identifier of the Stakeholder in the referenced OCF package that represents the holder | `REQUIRED` |
| security_ids   | [`STRING`] | Identifiers of the securities held, as recorded in the referenced OCF package          | -          |
| manifest_uri   | `STRING`   | Optional URI or path of the referenced OCF manifest file                               | -          |

**Source Code:** [schema/types/ExternalOcfSecurityReference](../../../../schema/types/ExternalOcfSecurityReference.schema.json)

Copyright © 2026 Open Cap Table Coalition.
