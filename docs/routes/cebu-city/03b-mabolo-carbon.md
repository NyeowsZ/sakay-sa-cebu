---
id: 03b-mabolo-carbon
code: "03B"
name: "Mabolo – Mango Ave – Fuente – Jones – Colon – Carbon"
signboard: "03B MABOLO / MANGO / FUENTE / CARBON"
corridor: cebu-city
vehicleTypes: ["traditional_puj"]
boardingMode: highway_hail
color: "#e11d48"
confidence: community
status: community
fare: null
hubs: ["sm-mabolo-nbt", "colon-downtown"]
directions:
  outbound:
    label: "Carbon → M.J. Cuenco → Mabolo"
    osmRelationId: 21251277
    routingAnchors:
      - [10.292010, 123.899930, "Carbon Market Unit 3"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.319220, 123.916120, "Sindulan / Mabolo"]
    landmarks:
      - "Carbon Public Market"
      - "MCWD / CTU / T. Padilla"
      - "Lorega / M.J. Cuenco Ave"
      - "Crossing Mabolo"
      - "Sindulan, Mabolo"
  inbound:
    label: "Mabolo → Mango Ave → Fuente → Jones → Carbon"
    osmRelationId: 21251278
    routingAnchors:
      - [10.319220, 123.916120, "Sindulan / Mabolo"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.296302, 123.898280, "Colon Street / Downtown"]
      - [10.292010, 123.899930, "Carbon Market Unit 3"]
    landmarks:
      - "Sindulan, Mabolo"
      - "Crossing Mabolo / Hipodromo"
      - "Gen. Maxilom (Mango Ave)"
      - "Fuente Osmeña Circle"
      - "Osmeña Blvd / Jones Ave"
      - "Colon Street / Carbon Market"
sources:
  - "https://www.openstreetmap.org/relation/21251277"
  - "https://www.openstreetmap.org/relation/21251278"
---
Classic one-way inner-city loop from **Mabolo** across **Mango Ave**, **Fuente Osmeña**, **Jones Ave**, and **Colon** down to **Carbon Market**, returning up **M.J. Cuenco Ave** to Mabolo.
