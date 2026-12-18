---
id: 01k-urgello-parkmall
code: "01K"
name: "Urgello – Colon – SM Mabolo – Parkmall"
signboard: "01K URGELLO / COLON / SM / PARKMALL"
corridor: cebu-city
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: highway_hail
color: "#db2777"
confidence: community
status: community
fare: null
hubs: ["parkmall-mandaue", "sm-mabolo-nbt", "colon-downtown"]
directions:
  outbound:
    label: "Urgello → Colon → SM Mabolo → Parkmall"
    osmRelationId: 21251290
    routingAnchors:
      - [10.304850, 123.893080, "Ascension / V. Urgello"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.324638, 123.933007, "Parkmall Mandaue"]
    landmarks:
      - "Urgello / SWU PHINMA"
      - "Elizabeth Mall (E-Mall)"
      - "Colon Street / Downtown"
      - "Robinsons Galleria / City Health"
      - "SM City Cebu / North Bus Terminal"
      - "Parkmall Mandaue"
  inbound:
    label: "Parkmall → SM Mabolo → Colon → Urgello"
    osmRelationId: 21251289
    routingAnchors:
      - [10.324638, 123.933007, "Parkmall Mandaue"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.304850, 123.893080, "Ascension / V. Urgello"]
    landmarks:
      - "Parkmall Mandaue"
      - "SM City Cebu / North Bus Terminal"
      - "Robinsons Galleria / Pier 4"
      - "Colon Street / Downtown"
      - "Elizabeth Mall (E-Mall)"
      - "Urgello / SWU PHINMA"
sources:
  - "https://www.openstreetmap.org/relation/21251290"
  - "https://www.openstreetmap.org/relation/21251289"
---
High-frequency link from **Urgello** and **Colon** past **Robinsons Galleria** and **SM Mabolo** out to **Parkmall**. Very reliable east-to-downtown connector.
