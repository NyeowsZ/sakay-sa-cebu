---
id: cibus-itpark-srp
code: "CIBUS"
name: "CIBUS / Cebu BRT (IT Park – Ayala – Fuente – CSBT – SM Seaside – Il Corso)"
signboard: "CIBUS IT PARK / AYALA / FUENTE / SRP / IL CORSO"
corridor: cebu-city
vehicleTypes: ["city_bus"]
boardingMode: terminal
color: "#0f766e"
confidence: community
status: community
fare: null
hubs: ["it-park-terminal", "ayala-center-cebu"]
directions:
  outbound:
    label: "IT Park → Ayala → Fuente → CSBT → SM Seaside → Il Corso"
    osmRelationId: 20586938
    routingAnchors:
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
      - [10.318843, 123.903736, "Ayala Center Cebu"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.298725, 123.894039, "Cebu South Bus Terminal (CSBT)"]
      - [10.281410, 123.879730, "SM Seaside City Cebu"]
      - [10.263530, 123.874950, "Il Corso SRP"]
    landmarks:
      - "Cebu IT Park Transport Terminal"
      - "Ayala Center Cebu"
      - "Capitol / Fuente Osmeña Circle"
      - "Cebu South Bus Terminal (CSBT)"
      - "Mambaling / SM Seaside City Cebu"
      - "Il Corso SRP"
  inbound:
    label: "Il Corso → SM Seaside → CSBT → Fuente → Ayala → IT Park"
    osmRelationId: 20586939
    routingAnchors:
      - [10.263530, 123.874950, "Il Corso SRP"]
      - [10.281410, 123.879730, "SM Seaside City Cebu"]
      - [10.298725, 123.894039, "Cebu South Bus Terminal (CSBT)"]
      - [10.309973, 123.892481, "Fuente Osmeña Circle"]
      - [10.318843, 123.903736, "Ayala Center Cebu"]
      - [10.331739, 123.906563, "Cebu IT Park Transport Terminal"]
    landmarks:
      - "Il Corso SRP"
      - "SM Seaside City Cebu"
      - "Cebu South Bus Terminal (CSBT)"
      - "Fuente Osmeña Circle / Capitol"
      - "Ayala Center Cebu"
      - "Cebu IT Park Transport Terminal"
sources:
  - "https://www.openstreetmap.org/relation/20586938"
  - "https://www.openstreetmap.org/relation/20586939"
---
High-capacity **CIBUS / BRT** trunk linking **Cebu IT Park** and **Ayala Center** through **Capitol**, **Fuente Osmeña**, and **Cebu South Bus Terminal (CSBT)** down to **SM Seaside** and **Il Corso** in SRP.
