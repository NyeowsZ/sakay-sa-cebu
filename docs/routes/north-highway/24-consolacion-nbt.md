---
id: 24-consolacion-nbt
code: "24"
name: "Consolacion – North Bus Terminal"
signboard: "24 CONSOLACION / PARKMALL / SM"
corridor: north-highway
vehicleTypes: ["multicab", "modern_puj"]
boardingMode: hybrid
color: "#0d9488"
confidence: community
status: community
fare: null
hubs: ["sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "parkmall-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "SM Consolacion → Parkmall → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.379256, 123.964965, "SM City Consolacion"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "Parkmall Mandaue"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Parkmall → Consolacion"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.379256, 123.964965, "SM City Consolacion"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Parkmall Mandaue"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
sources:
  - "Consolacion–Mandaue corridor field notes"
---
Short-haul trunk from **SM Consolacion** through **Mandaue** and **Parkmall** to **SM Mabolo / NBT**. High seat turnover around Pacific Mall and Highway Seno.
