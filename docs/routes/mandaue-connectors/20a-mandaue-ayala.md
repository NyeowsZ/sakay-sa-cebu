---
id: 20a-mandaue-ayala
code: "20A"
name: "Mandaue (Pacific Mall) – Subangdaku – Mabolo – Ayala"
signboard: "20A PACIFIC MALL / MABOLO / AYALA"
corridor: mandaue-connectors
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: hybrid
color: "#6d28d9"
confidence: community
status: community
fare: null
hubs: ["pacific-mall-mandaue", "highway-seno-mandaue", "ayala-center-cebu"]
directions:
  outbound:
    label: "Pacific Mall → Highway Seno → Mabolo → Ayala"
    osmRelationId: 3207166
    routingAnchors:
      - [10.341535, 123.947344, "Pacific Mall Mandaue"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
    landmarks:
      - "Pacific Mall Mandaue"
      - "Plaridel / Mandaue Centro"
      - "Highway Seno Junction"
      - "Subangdaku"
      - "Crossing Mabolo"
      - "Ayala Center Cebu (PUJ Terminal)"
  inbound:
    label: "Ayala → Mabolo → Highway Seno → Pacific Mall"
    osmRelationId: 3207109
    routingAnchors:
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.341535, 123.947344, "Pacific Mall Mandaue"]
    landmarks:
      - "Ayala Center Cebu (PUJ Terminal)"
      - "Crossing Mabolo"
      - "Subangdaku"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
sources:
  - "https://www.openstreetmap.org/relation/3207166"
  - "https://www.openstreetmap.org/relation/3207109"
---
Direct Mandaue-to-Cebu Business Park connector from **Pacific Mall** through **Highway Seno**, **Subangdaku**, and **Mabolo** straight into **Ayala Center Cebu**.

- **Best Transfer**: Step off a North Highway ride (24/25/26/27/Ceres) at **Pacific Mall** or **Highway Seno** and catch `20A` to **Ayala** without detouring via SM Mabolo.
