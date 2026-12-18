---
id: 04l-lahug-ayala-sm
code: "04L"
name: "SM Mabolo – Ayala Center – Lahug / JY Square"
signboard: "04L SM MABOLO / AYALA / LAHUG / JY"
corridor: cebu-city
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: hybrid
color: "#059669"
confidence: community
status: community
fare: null
hubs: ["sm-mabolo-nbt", "ayala-center-cebu", "it-park-terminal"]
directions:
  outbound:
    label: "SM Mabolo → Ayala → Lahug / JY Square"
    osmRelationId: 14991302
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.330110, 123.897630, "JY Square Mall / Lahug"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Crossing Mabolo / Carmelite"
      - "Cardinal Rosales / Ayala Center Cebu"
      - "Archbishop Reyes / Gorordo"
      - "JY Square Mall / Lahug (near IT Park)"
  inbound:
    label: "Lahug / JY Square → Ayala → SM Mabolo"
    osmRelationId: 14991303
    routingAnchors:
      - [10.330110, 123.897630, "JY Square Mall / Lahug"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "JY Square Mall / Lahug"
      - "UP Cebu / Gorordo Ave"
      - "Ayala Center Cebu"
      - "Crossing Mabolo"
      - "SM City Cebu / North Bus Terminal"
sources:
  - "https://www.openstreetmap.org/relation/14991302"
  - "https://www.openstreetmap.org/relation/14991303"
---
The cleanest **SM Mabolo → Ayala → Lahug / JY Square** transfer route for anyone arriving from Danao, Carmen, or Liloan.

- **Boarding at SM**: Board at the **SM City Cebu PUJ Terminal** / North Bus Terminal bay rather than walking out to the highway.
- **IT Park access**: Alight along **Salinas Drive / JY Square** for a short walk into **Cebu IT Park**, or transfer at Ayala.
