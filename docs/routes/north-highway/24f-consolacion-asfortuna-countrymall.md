---
id: 24f-consolacion-asfortuna-countrymall
code: "24F"
name: "Consolacion – Highway Seno – A.S. Fortuna – Country Mall"
signboard: "24F CONSOLACION / A.S. FORTUNA / COUNTRY MALL"
corridor: north-highway
vehicleTypes: ["traditional_puj"]
boardingMode: hybrid
color: "#db2777"
confidence: community
status: community
fare: null
hubs: ["sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "as-fortuna-jmall", "banilad-country-mall"]
directions:
  outbound:
    label: "SM Consolacion → Highway Seno → A.S. Fortuna → Country Mall"
    osmRelationId: null
    routingAnchors:
      - [10.379256, 123.964965, "SM City Consolacion"]
      - [10.334785, 123.933618, "SM J Mall (A.S. Fortuna St)"]
      - [10.339397, 123.911598, "Gaisano Country Mall / Banilad"]
    landmarks:
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "A.S. Fortuna St (SM J Mall)"
      - "Banilad (Foodland)"
      - "Gaisano Country Mall"
  inbound:
    label: "Country Mall → A.S. Fortuna → Highway Seno → SM Consolacion"
    osmRelationId: null
    routingAnchors:
      - [10.339397, 123.911598, "Gaisano Country Mall / Banilad"]
      - [10.334785, 123.933618, "SM J Mall (A.S. Fortuna St)"]
      - [10.379256, 123.964965, "SM City Consolacion"]
    landmarks:
      - "Gaisano Country Mall"
      - "Banilad (Foodland)"
      - "A.S. Fortuna St (SM J Mall)"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
sources:
  - "OpenStreetMap road geometry (Cebu North Road, M.C. Briones St, A.S. Fortuna St, Gov. M. Cuenco Ave)"
  - "Consolacion–Banilad PUJ corridor survey"
---
Short-turn **Consolacion → A.S. Fortuna → Country Mall** route connecting **SM City Consolacion** and **Mandaue Highway** directly into **SM J Mall** and **Banilad / Gaisano Country Mall**.
