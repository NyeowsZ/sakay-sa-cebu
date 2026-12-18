---
id: 27-danao-nbt
code: "27"
name: "Danao – North Bus Terminal / SM Mabolo"
signboard: "27 DANAO / SM MABOLO / NBT"
corridor: north-highway
vehicleTypes: ["multicab", "modern_puj"]
boardingMode: hybrid
color: "#2563eb"
confidence: community
status: community
fare: null
hubs: ["danao-terminal", "compostela-plaza", "liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Danao → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.518001, 124.028374, "Danao City Terminal & Public Market"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Danao City Terminal & Public Market"
      - "Compostela Municipal Plaza"
      - "Liloan Poblacion Highway"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Danao"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.518001, 124.028374, "Danao City Terminal & Public Market"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion Highway"
      - "Compostela Municipal Plaza"
      - "Danao City Terminal & Public Market"
sources:
  - "LTFRB Region VII Route 27 corridor & commuter logs"
---
Workhorse jeepney/multicab line linking **Danao** directly along Cebu North Road with **Mandaue** and **SM Mabolo / NBT**.

- **Look for**: Signboard `27` with `DANAO` or `SM / NBT`. Modern white-and-blue aircon PUJs also run this corridor.
- **Tip**: To reach **IT Park** or **Ayala**, ride 27 to **SM Mabolo / NBT** and transfer cleanly to **04L** or **03Q**.
