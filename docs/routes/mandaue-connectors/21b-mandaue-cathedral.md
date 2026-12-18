---
id: 21b-mandaue-cathedral
code: "21B"
name: "Mandaue (Ibabao / Highway Seno) – Ayala – Fuente – Carbon"
signboard: "21B MANDAUE / AYALA / FUENTE / CARBON"
corridor: mandaue-connectors
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: highway_hail
color: "#7c3aed"
confidence: community
status: community
fare: null
hubs: ["pacific-mall-mandaue", "highway-seno-mandaue", "ayala-center-cebu", "colon-downtown"]
directions:
  outbound:
    label: "Ibabao / Highway Seno → Ayala → Fuente → Carbon"
    osmRelationId: null
    routingAnchors:
      - [10.341535, 123.947344, "Pacific Mall Mandaue (Ibabao)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.292038, 123.897814, "Carbon Public Market"]
    landmarks:
      - "Pacific Mall Mandaue (Ibabao)"
      - "Highway Seno Junction"
      - "Subangdaku / Mabolo"
      - "Ayala Center Cebu"
      - "Fuente Osmeña Circle"
      - "Osmeña Blvd / Jones Ave"
      - "Colon Street / Downtown"
      - "Carbon Public Market"
  inbound:
    label: "Carbon → Colon → Fuente → Ayala → Ibabao / Highway Seno"
    osmRelationId: null
    routingAnchors:
      - [10.292038, 123.897814, "Carbon Public Market"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.341535, 123.947344, "Pacific Mall Mandaue (Ibabao)"]
    landmarks:
      - "Carbon Public Market"
      - "Colon Street / Downtown"
      - "Osmeña Blvd / Jones Ave"
      - "Fuente Osmeña Circle"
      - "Ayala Center Cebu"
      - "Mabolo / Subangdaku"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue (Ibabao)"
sources:
  - "Cebu City – Mandaue PUJ route directory (21B via Ayala & Jones/Fuente)"
---
Cross-city Mandaue connector running from **Ibabao / Highway Seno** through **Mabolo**, **Ayala Center Cebu**, **Fuente Osmeña / Jones Ave**, and **Colon** down to **Carbon Public Market**.

- **Contrast with 21A**: `21B` turns inland through **Ayala** and **Fuente/Jones**, whereas `21A` takes the Reclamation / SM City Cebu / Cathedral corridor.
