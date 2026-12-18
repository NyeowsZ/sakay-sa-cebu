---
id: 22a-ouano-cathedral
code: "22A"
name: "Mandaue (Ouano) – SM City Cebu – Cathedral"
signboard: "22A OUANO / MANDAUE / SM / CATHEDRAL"
corridor: mandaue-connectors
vehicleTypes: ["traditional_puj"]
boardingMode: highway_hail
color: "#a855f7"
confidence: community
status: community
fare: null
hubs: ["highway-seno-mandaue", "parkmall-mandaue", "sm-mabolo-nbt", "colon-downtown"]
directions:
  outbound:
    label: "Ouano (Mandaue) → Reclamation / SM → Cebu Cathedral"
    osmRelationId: 21241366
    routingAnchors:
      - [10.324370, 123.950220, "Ouano / C.M. Cabahug (Mandaue)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.295460, 123.903960, "Cebu Metropolitan Cathedral"]
    landmarks:
      - "Ouano / C.M. Cabahug (Mandaue)"
      - "Mandaue City Government Complex"
      - "Highway Seno Junction"
      - "SM City Cebu / North Reclamation"
      - "Cebu Metropolitan Cathedral"
  inbound:
    label: "Cebu Cathedral → M.J. Cuenco / SM → Ouano (Mandaue)"
    osmRelationId: 21241367
    routingAnchors:
      - [10.295460, 123.903960, "Cebu Metropolitan Cathedral"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.324370, 123.950220, "Ouano / C.M. Cabahug (Mandaue)"]
    landmarks:
      - "Cebu Metropolitan Cathedral"
      - "M.J. Cuenco Ave / Carreta"
      - "SM City Cebu"
      - "Highway Seno Junction"
      - "Mandaue Centro / Ouano"
sources:
  - "https://www.openstreetmap.org/relation/21241366"
  - "https://www.openstreetmap.org/relation/21241367"
---
Links **Ouano / Mandaue City Hall** via **Highway Seno** and the **SM City Cebu / Reclamation** corridor down to **Cebu Metropolitan Cathedral**.
