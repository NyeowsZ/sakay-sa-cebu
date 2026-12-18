---
id: 26-compostela-nbt
code: "26"
name: "Compostela – North Bus Terminal"
signboard: "26 COMPOSTELA / SM / NBT"
corridor: north-highway
vehicleTypes: ["multicab", "traditional_puj"]
boardingMode: hybrid
color: "#0284c7"
confidence: community
status: community
fare: null
hubs: ["compostela-plaza", "liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Compostela → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.453790, 124.012914, "Compostela Municipal Plaza"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Compostela Municipal Plaza"
      - "Liloan Poblacion Highway"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Compostela"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.453790, 124.012914, "Compostela Municipal Plaza"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion Highway"
      - "Compostela Municipal Plaza"
sources:
  - "North Cebu PUJ corridor survey"
---
Short-turn north corridor route starting in **Compostela**, great if Danao (27) units arrive full during morning rush.
