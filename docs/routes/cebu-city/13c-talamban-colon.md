---
id: 13c-talamban-colon
code: "13C"
name: "Talamban – Banilad – Ayala – Echavez – Sikatuna – Colon"
signboard: "13C TALAMBAN / BANILAD / AYALA / COLON"
corridor: cebu-city
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: highway_hail
color: "#ea580c"
confidence: community
status: community
fare: null
hubs: ["it-park-terminal", "ayala-center-cebu", "colon-downtown"]
directions:
  outbound:
    label: "Talamban → Banilad → Ayala → Echavez → Colon"
    osmRelationId: 21251276
    routingAnchors:
      - [10.370950, 123.924790, "Tantay PUJ Terminal (Talamban)"]
      - [10.331739, 123.906563, "Gov. Cuenco Ave (near IT Park)"]
      - [10.318843, 123.903736, "Ayala Center Cebu"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
    landmarks:
      - "Talamban (Tantay Terminal)"
      - "Gaisano Grand Talamban / Banilad"
      - "Gov. Cuenco Ave (near IT Park)"
      - "Ayala Center Cebu"
      - "Echavez St / Sikatuna"
      - "Colon Street / Downtown"
  inbound:
    label: "Colon → Sikatuna → Echavez → Ayala → Banilad → Talamban"
    osmRelationId: 21251275
    routingAnchors:
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.318843, 123.903736, "Ayala Center Cebu"]
      - [10.331739, 123.906563, "Gov. Cuenco Ave (near IT Park)"]
      - [10.370950, 123.924790, "Tantay PUJ Terminal (Talamban)"]
    landmarks:
      - "Colon Street / Downtown"
      - "USC Main / P. del Rosario / Lorega"
      - "Echavez St / Ayala Center Cebu"
      - "Gov. Cuenco Ave (near IT Park)"
      - "Banilad / Talamban"
sources:
  - "https://www.openstreetmap.org/relation/21251276"
  - "https://www.openstreetmap.org/relation/21251275"
---
Backbone north-south inner-city spine connecting **Talamban** and **Banilad** past **IT Park (Gov. Cuenco)** and **Ayala Center**, cutting down **Echavez** and **Sikatuna** to **Colon Downtown**.
