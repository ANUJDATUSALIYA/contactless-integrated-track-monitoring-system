// Sample Track Segment Datasets matching Table I schema from IEEE Research Paper
// Enhanced with Indian Railways corridor metadata (RDSO / CRIS standards)

export const initialTrackSegments = [
  {
    id: "S001",
    section: "Mainline",
    corridor: "Delhi - Kanpur Trunk (NR)",
    chainageKm: "KM 142.200",
    gaugeDev: 2.1,
    twist: 3.0,
    temp: 41.2,
    vib: 0.42,
    speedLimit: 130,
    currentSpeed: 122,
    status: "Normal",
    lat: 28.5355,
    lng: 77.3910,
    tqi: 92.4,
    trafficMGT: 68.5,
    lastInspected: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    defects: []
  },
  {
    id: "S002",
    section: "Suburban",
    corridor: "Mumbai Western Corridor (WR)",
    chainageKm: "KM 34.600",
    gaugeDev: 5.8,
    twist: 8.5,
    temp: 47.0,
    vib: 0.91,
    speedLimit: 105,
    currentSpeed: 88,
    status: "Alert",
    lat: 19.1176,
    lng: 72.8465,
    tqi: 63.8,
    trafficMGT: 82.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    defects: [
      {
        type: "Missing Elastic Rail Clip (ERC)",
        severity: "Alert",
        confidence: 0.942,
        bogieAxle: "Right Rail Fastener #14"
      }
    ]
  },
  {
    id: "S003",
    section: "Freight",
    corridor: "Western DFC Rewari - Palanpur (DFCCIL)",
    chainageKm: "KM 218.400",
    gaugeDev: 3.4,
    twist: 5.2,
    temp: 52.4,
    vib: 0.67,
    speedLimit: 100,
    currentSpeed: 94,
    status: "Watch",
    lat: 27.8974,
    lng: 76.2711,
    tqi: 76.1,
    trafficMGT: 110.5,
    lastInspected: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    defects: [
      {
        type: "Thermal Expansion Stress Concentration",
        severity: "Watch",
        confidence: 0.887,
        bogieAxle: "Both Rails"
      }
    ]
  },
  {
    id: "S004",
    section: "Branch line",
    corridor: "Solapur - Gadag Feeder (SWR)",
    chainageKm: "KM 87.100",
    gaugeDev: 7.2,
    twist: 11.0,
    temp: 58.6,
    vib: 1.35,
    speedLimit: 75,
    currentSpeed: 62,
    status: "Critical",
    lat: 16.4820,
    lng: 75.8234,
    tqi: 41.2,
    trafficMGT: 24.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    defects: [
      {
        type: "Severe Twist & Rail Buckling Risk",
        severity: "Critical",
        confidence: 0.978,
        bogieAxle: "Left Rail Joint #4"
      },
      {
        type: "PSC Sleeper Cracking & Ballast Void",
        severity: "Critical",
        confidence: 0.934,
        bogieAxle: "Sleeper #1042"
      }
    ]
  },
  {
    id: "S005",
    section: "Mainline",
    corridor: "Howrah - Asansol Chord (ER)",
    chainageKm: "KM 198.800",
    gaugeDev: 1.8,
    twist: 2.4,
    temp: 39.8,
    vib: 0.38,
    speedLimit: 130,
    currentSpeed: 128,
    status: "Normal",
    lat: 23.6889,
    lng: 86.9661,
    tqi: 94.7,
    trafficMGT: 72.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    defects: []
  },
  {
    id: "S006",
    section: "Mainline",
    corridor: "New Delhi - Agra Cantt Semi-High Speed (NCR)",
    chainageKm: "KM 122.500",
    gaugeDev: 2.9,
    twist: 4.1,
    temp: 44.5,
    vib: 0.54,
    speedLimit: 160,
    currentSpeed: 145,
    status: "Watch",
    lat: 27.4924,
    lng: 77.6737,
    tqi: 83.2,
    trafficMGT: 78.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    defects: [
      {
        type: "Micro-corrugation on Gauge Corner",
        severity: "Watch",
        confidence: 0.812,
        bogieAxle: "Outer Rail Curve"
      }
    ]
  },
  {
    id: "S007",
    section: "Freight",
    corridor: "Eastern DFC Khurja - Kanpur (DFCCIL)",
    chainageKm: "KM 312.700",
    gaugeDev: 6.4,
    twist: 8.8,
    temp: 51.0,
    vib: 1.12,
    speedLimit: 100,
    currentSpeed: 82,
    status: "Critical",
    lat: 26.8467,
    lng: 80.9462,
    tqi: 48.6,
    trafficMGT: 125.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    defects: [
      {
        type: "Axle Impact Spike (> 1.12g) - Joint Dip",
        severity: "Critical",
        confidence: 0.965,
        bogieAxle: "Weld Joint KM 312+740"
      }
    ]
  },
  {
    id: "S008",
    section: "Suburban",
    corridor: "Chennai Central - Arakkonam (SR)",
    chainageKm: "KM 52.300",
    gaugeDev: 3.1,
    twist: 3.8,
    temp: 43.1,
    vib: 0.48,
    status: "Normal",
    speedLimit: 110,
    currentSpeed: 95,
    lat: 13.0827,
    lng: 80.2707,
    tqi: 89.1,
    trafficMGT: 64.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    defects: []
  },
  {
    id: "S009",
    section: "Branch line",
    corridor: "Bhor Ghat Incline Section (CR)",
    chainageKm: "KM 118.900",
    gaugeDev: 5.4,
    twist: 7.9,
    temp: 46.2,
    vib: 0.89,
    speedLimit: 60,
    currentSpeed: 50,
    status: "Alert",
    lat: 18.7533,
    lng: 73.4057,
    tqi: 59.4,
    trafficMGT: 42.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    defects: [
      {
        type: "Excessive Rail Side Wear & Cant Deficiency",
        severity: "Alert",
        confidence: 0.915,
        bogieAxle: "High Rail Sharp Curve"
      }
    ]
  },
  {
    id: "S010",
    section: "Freight",
    corridor: "Koraput - Rayagada Heavy Ore Line (ECoR)",
    chainageKm: "KM 74.500",
    gaugeDev: 4.8,
    twist: 6.2,
    temp: 48.9,
    vib: 0.78,
    speedLimit: 65,
    currentSpeed: 58,
    status: "Watch",
    lat: 19.1726,
    lng: 83.4163,
    tqi: 72.3,
    trafficMGT: 95.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    defects: [
      {
        type: "Ballast Fouling and Pumping Silt",
        severity: "Watch",
        confidence: 0.845,
        bogieAxle: "Trackbed Subgrade"
      }
    ]
  },
  {
    id: "S011",
    section: "Mainline",
    corridor: "Mumbai - Vadodara Trunk (WR)",
    chainageKm: "KM 264.100",
    gaugeDev: 2.2,
    twist: 3.2,
    temp: 42.0,
    vib: 0.41,
    speedLimit: 130,
    currentSpeed: 125,
    status: "Normal",
    lat: 21.1702,
    lng: 72.8311,
    tqi: 93.0,
    trafficMGT: 74.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    defects: []
  },
  {
    id: "S012",
    section: "Branch line",
    corridor: "Kalka - Shimla Heritage Line (NR)",
    chainageKm: "KM 45.200",
    gaugeDev: 6.9,
    twist: 9.8,
    temp: 34.0,
    vib: 1.08,
    speedLimit: 35,
    currentSpeed: 28,
    status: "Critical",
    lat: 30.9850,
    lng: 77.0910,
    tqi: 45.5,
    trafficMGT: 12.0,
    lastInspected: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    defects: [
      {
        type: "Retaining Wall Subsidence & Twist > 9mm",
        severity: "Critical",
        confidence: 0.982,
        bogieAxle: "Valley Side Rail"
      }
    ]
  }
];
