---
id: 17b-apas-itpark-carbon
code: "17B"
name: "Apas / IT Park – JY – Escario – Fuente – Carbon"
signboard: "17B APAS / IT PARK / FUENTE / CARBON"
corridor: cebu-city
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: highway_hail
color: "#dc2626"
confidence: community
status: community
fare: null
hubs: ["it-park-terminal", "colon-downtown"]
directions:
  outbound:
    label: "Apas → IT Park → JY Square → Escario → Fuente → Carbon"
    osmRelationId: 3177015
    routingAnchors:
      - [10.340560, 123.906360, "Apas (Camp Lapu-Lapu)"]
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
      - [10.330110, 123.897630, "JY Square Mall"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.292038, 123.897814, "Carbon Public Market"]
    landmarks:
      - "Apas / Camp Lapu-Lapu"
      - "Cebu IT Park (Salinas Drive)"
      - "JY Square Mall / Lahug"
      - "Escario St / Capitol"
      - "Fuente Osmeña Circle"
      - "Osmeña Blvd / Colon"
      - "Carbon Public Market"
  inbound:
    label: "Carbon → Fuente → Escario → JY Square → IT Park → Apas"
    osmRelationId: null
    routingAnchors:
      - [10.292038, 123.897814, "Carbon Public Market"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.330110, 123.897630, "JY Square Mall"]
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
      - [10.340560, 123.906360, "Apas (Camp Lapu-Lapu)"]
    landmarks:
      - "Carbon Public Market"
      - "Colon Street / Osmeña Blvd"
      - "Fuente Osmeña Circle"
      - "Escario St / Gorordo"
      - "JY Square Mall"
      - "Cebu IT Park"
      - "Apas / Camp Lapu-Lapu"
sources:
  - "https://www.openstreetmap.org/relation/3177015"
---
Core uptown-to-downtown connector from **Apas** and **Cebu IT Park** through **JY Square**, **Escario St / Capitol**, **Fuente Osmeña**, and **Jones Ave** to **Colon** and **Carbon Market**.
