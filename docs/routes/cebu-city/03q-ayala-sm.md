---
id: 03q-ayala-sm
code: "03Q"
name: "Ayala Center Cebu – SM City Cebu"
signboard: "03Q AYALA / MABOLO / SM CITY CEBU"
corridor: cebu-city
vehicleTypes: ["traditional_puj", "modern_puj"]
boardingMode: terminal
color: "#16a34a"
confidence: community
status: community
fare: null
hubs: ["ayala-center-cebu", "sm-mabolo-nbt"]
directions:
  outbound:
    label: "Ayala Center Cebu → Crossing Mabolo → SM City Cebu"
    osmRelationId: 21267108
    routingAnchors:
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "Ayala Center Cebu (PUJ Terminal)"
      - "Samar Loop / Barrio Luz"
      - "Cardinal Rosales / Carmelite"
      - "Crossing Mabolo"
      - "SM City Cebu (PUJ Terminal)"
  inbound:
    label: "SM City Cebu → Crossing Mabolo → Ayala Center Cebu"
    osmRelationId: 21267107
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.315190, 123.914210, "Crossing Mabolo"]
      - [10.318843, 123.903736, "Ayala Center Cebu (PUJ Terminal)"]
    landmarks:
      - "SM City Cebu (PUJ Terminal)"
      - "Mabolo Elementary School"
      - "Crossing Mabolo / Carmelite"
      - "Cardinal Rosales Ave"
      - "Ayala Center Cebu (PUJ Terminal)"
sources:
  - "https://www.openstreetmap.org/relation/21267108"
  - "https://www.openstreetmap.org/relation/21267107"
---
Short, high-frequency shuttle jeepney dedicated to **Ayala Center Cebu ↔ SM City Cebu** via **Cardinal Rosales Ave** and **Mabolo**. Ideal transfer for North Highway arrivals heading straight to Cebu Business Park.
