---
id: mybus-sm-srp
code: "MY01"
name: "MyBus (SM City Cebu – Galleria – SM Seaside SRP)"
signboard: "MYBUS SM CITY / GALLERIA / SM SEASIDE SRP"
corridor: cebu-city
vehicleTypes: ["city_bus"]
boardingMode: terminal
color: "#0369a1"
confidence: community
status: community
fare: null
hubs: ["sm-mabolo-nbt"]
directions:
  outbound:
    label: "SM City Cebu → Robinsons Galleria → SM Seaside SRP"
    osmRelationId: 6197178
    routingAnchors:
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
      - [10.304054, 123.911224, "Robinsons Galleria Cebu"]
      - [10.281410, 123.879730, "SM Seaside City Cebu"]
    landmarks:
      - "SM City Cebu (MyBus Terminal)"
      - "Robinsons Galleria Cebu"
      - "Plaza Independencia / SRP Tunnel"
      - "SM Seaside City Cebu"
  inbound:
    label: "SM Seaside SRP → Robinsons Galleria → SM City Cebu"
    osmRelationId: null
    routingAnchors:
      - [10.281410, 123.879730, "SM Seaside City Cebu"]
      - [10.304054, 123.911224, "Robinsons Galleria Cebu"]
      - [10.311468, 123.921263, "SM City Cebu / North Bus Terminal"]
    landmarks:
      - "SM Seaside City Cebu"
      - "SRP Coastal Road / Tunnel"
      - "Robinsons Galleria Cebu"
      - "SM City Cebu (MyBus Terminal)"
sources:
  - "https://www.openstreetmap.org/relation/6197178"
---
Air-conditioned **MyBus** coastal express linking **SM City Cebu / North Bus Terminal** past **Robinsons Galleria** and through the **SRP Tunnel** straight to **SM Seaside City Cebu**.
