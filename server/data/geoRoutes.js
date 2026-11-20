// Georeferenced track routes and key railway junctions across Indian Railways
export const railwayCorridors = [
  {
    id: "wdfc",
    name: "Western Dedicated Freight Corridor (WDFC)",
    description: "Heavy haul corridor with 25T-32.5T axle load between Dadri and Palanpur / Vadodara",
    nominalSpeed: 100,
    gauge: "Broad Gauge 1676 mm",
    totalKm: 1504,
    color: "#3b82f6",
    path: [
      { name: "Dadri DFC Terminal", km: "KM 0.0", lat: 28.5532, lng: 77.5539 },
      { name: "Rewari Junction DFC", km: "KM 128.0", lat: 28.1838, lng: 76.6212 },
      { name: "Ateli DFC Yard", km: "KM 165.4", lat: 28.0267, lng: 76.2731 },
      { name: "Phulera Junction", km: "KM 340.2", lat: 26.8732, lng: 75.2389 },
      { name: "Ajmer DFC Bypass", km: "KM 420.0", lat: 26.4499, lng: 74.6399 },
      { name: "Marwar Junction", km: "KM 560.5", lat: 25.7291, lng: 73.6186 },
      { name: "Abu Road Junction", km: "KM 685.2", lat: 24.4776, lng: 72.7842 },
      { name: "Palanpur Junction", km: "KM 740.0", lat: 24.1724, lng: 72.4284 },
      { name: "Mehsana DFC Base", km: "KM 805.1", lat: 23.5880, lng: 72.3693 },
      { name: "Sanand Industrial Siding", km: "KM 870.4", lat: 22.9912, lng: 72.3789 },
      { name: "Vadodara DFC Yard", km: "KM 980.0", lat: 22.3072, lng: 73.1812 }
    ]
  },
  {
    id: "golden_quad_north",
    name: "Delhi - Kanpur - Howrah High-Density Trunk",
    description: "Golden Quadrilateral trunk route carrying premier Rajdhani & Vande Bharat expresses",
    nominalSpeed: 130,
    gauge: "Broad Gauge 1676 mm",
    totalKm: 1445,
    color: "#10b981",
    path: [
      { name: "New Delhi Railway Station (NDLS)", km: "KM 0.0", lat: 28.6429, lng: 77.2195 },
      { name: "Ghaziabad Junction", km: "KM 25.4", lat: 28.6692, lng: 77.4538 },
      { name: "Aligarh Junction", km: "KM 131.0", lat: 27.8974, lng: 78.0880 },
      { name: "Tundla Junction", km: "KM 209.5", lat: 27.2065, lng: 78.2415 },
      { name: "Etawah Junction", km: "KM 300.8", lat: 26.7768, lng: 79.0304 },
      { name: "Kanpur Central", km: "KM 440.0", lat: 26.4547, lng: 80.3507 },
      { name: "Fatehpur", km: "KM 518.2", lat: 25.9264, lng: 80.8130 },
      { name: "Prayagraj Junction", km: "KM 635.0", lat: 25.4358, lng: 81.8463 },
      { name: "Pt. Deen Dayal Upadhyaya (Mughalsarai)", km: "KM 788.0", lat: 25.2818, lng: 83.1187 },
      { name: "Gaya Junction", km: "KM 990.0", lat: 24.7914, lng: 85.0002 },
      { name: "Dhanbad Coalfield Junction", km: "KM 1190.0", lat: 23.7957, lng: 86.4304 },
      { name: "Asansol Junction", km: "KM 1250.0", lat: 23.6889, lng: 86.9661 },
      { name: "Bardhaman Junction", km: "KM 1350.0", lat: 23.2324, lng: 87.8615 },
      { name: "Howrah Terminal", km: "KM 1445.0", lat: 22.5850, lng: 88.3426 }
    ]
  },
  {
    id: "mumbai_ahmedabad",
    name: "Mumbai - Surat - Ahmedabad Western Corridor",
    description: "High-density western passenger & suburban spine through Maharashtra & Gujarat",
    nominalSpeed: 130,
    gauge: "Broad Gauge 1676 mm",
    totalKm: 493,
    color: "#f59e0b",
    path: [
      { name: "Mumbai Central", km: "KM 0.0", lat: 18.9696, lng: 72.8194 },
      { name: "Bandra Terminus", km: "KM 14.5", lat: 19.0617, lng: 72.8436 },
      { name: "Borivali Suburban", km: "KM 34.6", lat: 19.2294, lng: 72.8574 },
      { name: "Virar Junction", km: "KM 60.1", lat: 19.4687, lng: 72.8055 },
      { name: "Palghar Coastal Section", km: "KM 87.0", lat: 19.6967, lng: 72.7655 },
      { name: "Dahanu Road", km: "KM 124.0", lat: 19.9723, lng: 72.7411 },
      { name: "Vapi Industrial Zone", km: "KM 170.0", lat: 20.3705, lng: 72.9106 },
      { name: "Valsad", km: "KM 198.5", lat: 20.6100, lng: 72.9342 },
      { name: "Surat Diamond City", km: "KM 263.0", lat: 21.2052, lng: 72.8407 },
      { name: "Bharuch Narmada Bridge", km: "KM 322.0", lat: 21.7051, lng: 72.9959 },
      { name: "Vadodara Junction", km: "KM 392.0", lat: 22.3107, lng: 73.1812 },
      { name: "Anand Junction", km: "KM 428.0", lat: 22.5645, lng: 72.9289 },
      { name: "Ahmedabad Kalupur", km: "KM 493.0", lat: 23.0225, lng: 72.5714 }
    ]
  },
  {
    id: "bhor_ghat",
    name: "Central Railway Bhor Ghat Mountain & Curve Incline",
    description: "Rugged steep 1:37 gradient mountain sector between Karjat and Lonavala",
    nominalSpeed: 60,
    gauge: "Broad Gauge 1676 mm",
    totalKm: 32,
    color: "#ef4444",
    path: [
      { name: "Karjat Junction", km: "KM 100.0", lat: 18.9100, lng: 73.3283 },
      { name: "Palasdari Catch Siding", km: "KM 104.2", lat: 18.8872, lng: 73.3340 },
      { name: "Thakurwadi Brake Testing", km: "KM 112.5", lat: 18.8250, lng: 73.3512 },
      { name: "Monkey Hill Catch Siding", km: "KM 118.9", lat: 18.7845, lng: 73.3756 },
      { name: "Khandala Mountain Crest", km: "KM 124.3", lat: 18.7610, lng: 73.3725 },
      { name: "Lonavala Hill Station", km: "KM 128.0", lat: 18.7533, lng: 73.4057 }
    ]
  }
];
