### Enum - Fund Entity Relationship Type

`https://raw.githubusercontent.com/Open-Cap-Table-Coalition/Open-Cap-Format-OCF/main/schema/enums/FundEntityRelationshipType.schema.json`

**Description:** _Enumeration of directional relationships between two vehicles in a fund structure. Each value reads as `<this entity> <relationship> <related entity>`:
- GENERAL_PARTNER_OF: this entity is the general partner, managing member or equivalent of the related entity
- INVESTMENT_MANAGER_OF: this entity is the investment manager or adviser of the related entity
- FEEDER_INTO: this entity invests substantially all of its assets into the related entity
- PARALLEL_TO: this entity invests side-by-side with the related entity
- ALTERNATIVE_INVESTMENT_VEHICLE_OF: this entity is an AIV formed by or for the related entity
- BLOCKER_FOR: this entity is a blocker through which the related entity holds one or more investments
- CO_INVESTMENT_VEHICLE_OF: this entity co-invests alongside the related entity
- CARRY_VEHICLE_OF: this entity receives the carried interest of the related entity
- CONTINUATION_VEHICLE_OF: this entity acquired assets from the related entity in a GP-led secondary
- AFFILIATE_OF: any other affiliation between the two entities_

**ONE OF:**</br>&bull; GENERAL_PARTNER_OF </br>&bull; INVESTMENT_MANAGER_OF </br>&bull; FEEDER_INTO </br>&bull; PARALLEL_TO </br>&bull; ALTERNATIVE_INVESTMENT_VEHICLE_OF </br>&bull; BLOCKER_FOR </br>&bull; CO_INVESTMENT_VEHICLE_OF </br>&bull; CARRY_VEHICLE_OF </br>&bull; CONTINUATION_VEHICLE_OF </br>&bull; AFFILIATE_OF

**Source Code:** [schema/enums/FundEntityRelationshipType](../../../../schema/enums/FundEntityRelationshipType.schema.json)

Copyright © 2026 Open Cap Table Coalition.
