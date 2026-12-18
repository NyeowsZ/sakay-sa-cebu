---
id: ceres-carmen-nbt
code: "CERES"
name: "Ceres Tours (Carmen – North Bus Terminal)"
signboard: "CEBU CITY / SM / NORTH BUS TERMINAL"
corridor: north-highway
vehicleTypes: ["provincial_bus"]
boardingMode: hybrid
color: "#d97706"
confidence: community
status: community
fare: null
hubs: ["carmen-public-market", "danao-terminal", "compostela-plaza", "liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "parkmall-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Carmen → Danao → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.591542, 124.018195, "Carmen Public Market"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Carmen Public Market"
      - "Danao City Terminal & Public Market"
      - "Compostela Municipal Plaza"
      - "Liloan Poblacion Highway"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "Parkmall Mandaue"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Danao → Carmen"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.591542, 124.018195, "Carmen Public Market"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Parkmall Mandaue"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion Highway"
      - "Compostela Municipal Plaza"
      - "Danao City Terminal & Public Market"
      - "Carmen Public Market"
sources:
  - "https://www.openstreetmap.org/relation/8382633"
  - "https://www.openstreetmap.org/relation/9354329"
  - "Cebu North Provincial Bus corridor (Carmen / Bogo / Hagnaya lines)"
---
Fastest highway-hail trunk from **Carmen** and **Danao** straight down Cebu North Road to **SM City Cebu / North Bus Terminal**.

- **Boarding**: Hail along the national highway shoulder south of Carmen Market, or board inside SM City Cebu / NBT bays northbound.
- **Best Transfers**: Step off at **Highway Seno** (for 21B/22B to Ayala & Carbon), **Parkmall** (for 01K), or **SM Mabolo / NBT** (for 04L to Ayala & IT Park).
