---
id: 21a-mandaue-cathedral
code: "21A"
name: "Mandaue (Pacific Mall) – SM City Cebu – Cathedral"
signboard: "21A PACIFIC MALL / SM / CATHEDRAL"
corridor: mandaue-connectors
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: highway_hail
color: "#8b5cf6"
confidence: community
status: community
fare: null
hubs: ["pacific-mall-mandaue", "highway-seno-mandaue", "parkmall-mandaue", "sm-mabolo-nbt", "colon-downtown"]
directions:
  outbound:
    label: "Pacific Mall → Reclamation / SM → Cebu Cathedral"
    osmRelationId: 21241576
    routingAnchors:
      - [10.341535, 123.947344, "Pacific Mall Mandaue"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.295460, 123.903960, "Cebu Metropolitan Cathedral"]
    landmarks:
      - "Pacific Mall Mandaue"
      - "Mandaue Centro / Highway Seno"
      - "Mabolo / North Reclamation"
      - "SM City Cebu"
      - "Robinsons Galleria / M.J. Cuenco"
      - "Cebu Metropolitan Cathedral"
  inbound:
    label: "Cebu Cathedral → SM / M.J. Cuenco → Pacific Mall"
    osmRelationId: 21241575
    routingAnchors:
      - [10.295460, 123.903960, "Cebu Metropolitan Cathedral"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.341535, 123.947344, "Pacific Mall Mandaue"]
    landmarks:
      - "Cebu Metropolitan Cathedral"
      - "M.J. Cuenco Ave / CTU / T. Padilla"
      - "SM City Cebu / Mabolo"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
sources:
  - "https://www.openstreetmap.org/relation/21241576"
  - "https://www.openstreetmap.org/relation/21241575"
---
Classic **Pacific Mall – Reclamation / SM – Cebu Cathedral** connector linking Mandaue Centro and Highway Seno with downtown Cebu near **Plaza Independencia** and **Sto. Niño**.
