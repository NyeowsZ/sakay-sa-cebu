---
id: 25-liloan-nbt
code: "25"
name: "Liloan – North Bus Terminal"
signboard: "25 LILOAN / SM / NBT"
corridor: north-highway
vehicleTypes: ["multicab", "modern_puj"]
boardingMode: hybrid
color: "#0891b2"
confidence: community
status: community
fare: null
hubs: ["liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Liloan → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.400287, 124.000058, "Liloan Poblacion Highway"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Liloan Poblacion Highway"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Liloan"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.400287, 124.000058, "Liloan Poblacion Highway"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion Highway"
sources:
  - "https://www.openstreetmap.org/relation/3279746 (legacy Mandaue–Liloan reference; OSRM highway trunk used to SM Mabolo)"
  - "North Cebu PUJ corridor survey"
---
Frequent **Liloan → Mandaue → SM Mabolo** run along Cebu North Road. Ideal fallback if 27 or Ceres buses pass by already packed.
