---
id: ceres-danao-itpark
code: "CERES-ITP"
name: "Ceres / Sugbo Transit (Danao – Cebu IT Park)"
signboard: "DANAO / MANDAUE / MABOLO / IT PARK"
corridor: north-highway
vehicleTypes: ["provincial_bus", "city_bus"]
boardingMode: hybrid
color: "#b45309"
confidence: community
status: community
fare: null
hubs: ["danao-terminal", "compostela-plaza", "liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "it-park-terminal"]
directions:
  outbound:
    label: "Danao → Highway Seno → Mabolo → IT Park"
    osmRelationId: null
    routingAnchors:
      - [10.518001, 124.028374, "Danao City Terminal & Public Market"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.315190, 123.914210, "Crossing Mabolo (Pope John Paul II Ave)"]
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
    landmarks:
      - "Danao City Terminal & Public Market"
      - "Compostela Municipal Plaza"
      - "Liloan Poblacion Highway"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno Junction"
      - "Crossing Mabolo"
      - "Cebu IT Park Transport Terminal"
  inbound:
    label: "IT Park → Mabolo → Highway Seno → Danao"
    osmRelationId: null
    routingAnchors:
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
      - [10.315190, 123.914210, "Crossing Mabolo (Pope John Paul II Ave)"]
      - [10.332064, 123.935540, "Highway Seno Junction"]
      - [10.389274, 123.980623, "Yati (Cebu North Road)"]
      - [10.518001, 124.028374, "Danao City Terminal & Public Market"]
    landmarks:
      - "Cebu IT Park Transport Terminal"
      - "Crossing Mabolo"
      - "Highway Seno Junction"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion Highway"
      - "Compostela Municipal Plaza"
      - "Danao City Terminal & Public Market"
sources:
  - "LTFRB Region VII Danao–Cebu IT Park modern bus/PUJ corridor"
  - "Cebu IT Park Transport Terminal bay directory"
---
Direct north-corridor express connecting **Danao**, **Liloan**, and **Consolacion** via **Highway Seno** and **Mabolo** straight into **Cebu IT Park Terminal** without needing a transfer at SM Mabolo.

- **Boarding**: Board at **Danao Terminal**, hail along Cebu North Road, or catch northbound trips inside **Cebu IT Park Transport Terminal**.
