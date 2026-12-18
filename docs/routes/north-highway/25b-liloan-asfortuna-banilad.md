---
id: 25b-liloan-asfortuna-banilad
code: "25B"
name: "Liloan – Consolacion – A.S. Fortuna – Banilad"
signboard: "25B LILOAN / CONSOLACION / A.S. FORTUNA / BANILAD"
corridor: north-highway
vehicleTypes: ["traditional_puj"]
boardingMode: highway_hail
color: "#7c3aed"
confidence: community
status: community
fare: null
hubs: ["liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "as-fortuna-jmall", "banilad-country-mall"]
directions:
  outbound:
    label: "Liloan → Consolacion → Highway Seno → A.S. Fortuna → Banilad"
    osmRelationId: null
    routingAnchors:
      - [10.400287, 124.000058, "Liloan Poblacion Highway"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.334785, 123.933618, "SM J Mall (A.S. Fortuna St)"]
      - [10.339397, 123.911598, "Gaisano Country Mall / Banilad"]
    landmarks:
      - "Liloan Poblacion Highway"
      - "Yati (Liloan)"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno / Maguikay"
      - "A.S. Fortuna St (SM J Mall)"
      - "Banilad / Foodland / Gaisano Country Mall"
  inbound:
    label: "Banilad → A.S. Fortuna → Highway Seno → Consolacion → Liloan"
    osmRelationId: null
    routingAnchors:
      - [10.339397, 123.911598, "Gaisano Country Mall / Banilad"]
      - [10.334785, 123.933618, "SM J Mall (A.S. Fortuna St)"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.400287, 124.000058, "Liloan Poblacion Highway"]
    landmarks:
      - "Banilad / Foodland / Gaisano Country Mall"
      - "A.S. Fortuna St (SM J Mall)"
      - "Highway Seno / Maguikay"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Yati (Liloan)"
      - "Liloan Poblacion Highway"
sources:
  - "OpenStreetMap road geometry (Cebu North Road, M.C. Briones St, A.S. Fortuna St, Gov. M. Cuenco Ave)"
  - "North Cebu–Banilad inland PUJ corridor survey"
---
Inland north-corridor branch splitting off **Highway Seno** onto **A.S. Fortuna Street** past **SM J Mall** to **Banilad / Gaisano Country Mall**. Saves north commuters from riding all the way down to SM Mabolo when heading to Banilad, IT Park, or Talamban (`13C` transfer).
