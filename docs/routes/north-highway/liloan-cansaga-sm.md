---
id: liloan-cansaga-sm
code: "LILOAN-CANSAGA"
name: "Liloan – Tayud – Cansaga Bridge – SM Mabolo"
signboard: "LILOAN / TAYUD / CANSAGA / PARKMALL / SM"
corridor: north-highway
vehicleTypes: ["modern_puj"]
boardingMode: hybrid
color: "#0891b2"
confidence: community
status: community
fare: null
hubs: ["liloan-highway", "cansaga-bridge", "parkmall-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Liloan Public Market → Tayud → Cansaga Bridge → Parkmall → SM Mabolo / NBT"
    osmRelationId: null
    routingAnchors:
      - [10.421077, 123.998001, "New Liloan Public Market (Cebu North Rd)"]
      - [10.376962, 123.992551, "S.A. Lauron Ave (Tayud, Liloan)"]
      - [10.351906, 123.971566, "Cansaga Bay Bridge (Tayud Consolacion)"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Liloan Public Market"
      - "Liloan Poblacion"
      - "Tayud (Liloan) / S.A. Lauron Ave"
      - "Tayud (Consolacion)"
      - "Cansaga Bay Bridge"
      - "Paknaan (Mandaue)"
      - "Parkmall Mandaue"
      - "SM City Cebu / North Bus Terminal"
  inbound:
    label: "SM Mabolo / NBT → Parkmall → Cansaga Bridge → Tayud → Liloan Public Market"
    osmRelationId: null
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.351906, 123.971566, "Cansaga Bay Bridge (Tayud Consolacion)"]
      - [10.376962, 123.992551, "S.A. Lauron Ave (Tayud, Liloan)"]
      - [10.421077, 123.998001, "New Liloan Public Market (Cebu North Rd)"]
    landmarks:
      - "SM City Cebu / North Bus Terminal"
      - "Parkmall Mandaue"
      - "Paknaan (Mandaue)"
      - "Cansaga Bay Bridge"
      - "Tayud (Consolacion)"
      - "Tayud (Liloan) / S.A. Lauron Ave"
      - "Liloan Poblacion"
      - "Liloan Public Market"
sources:
  - "OpenStreetMap road geometry (S.A. Lauron Ave, Cansaga-Tayud Rd, Cansaga Bay Bridge)"
  - "Liloan–Mandaue coastal bypass modern PUJ survey"
---
Coastal bypass modern PUJ connecting **Liloan Public Market** and **Tayud** across **Cansaga Bay Bridge** and **Paknaan** straight to **Parkmall** and **SM City Cebu / NBT**, avoiding Consolacion and Mandaue Highway bottlenecks.
