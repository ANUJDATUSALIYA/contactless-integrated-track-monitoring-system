// AI Models simulating IEEE Research Paper algorithms:
// 1. Multi-Sensor Random Forest Classifier (Table I grading)
// 2. Temporal Degradation Forecasting (LSTM 24-Month Horizon)
// 3. K-Means Risk Clustering for Maintenance Gang Scheduling
// 4. Defect Detection Delay Benchmarking

/**
 * Random Forest Track Geometry & Defect Classifier
 * Based on RDSO (Research Designs and Standards Organisation) guidelines
 */
export function classifySegmentRF(features) {
  const { gaugeDev = 2.0, twist = 3.0, temp = 40.0, vib = 0.40 } = features;

  // Normalized feature severity scores (0 to 1)
  const sGauge = Math.min(1, Math.max(0, (gaugeDev - 1.5) / 6.0));
  const sTwist = Math.min(1, Math.max(0, (twist - 2.0) / 9.0));
  const sTemp  = Math.min(1, Math.max(0, (temp - 35) / 25.0));
  const sVib   = Math.min(1, Math.max(0, (vib - 0.3) / 1.1));

  // Feature weights derived from Random Forest Gini Importance
  const weights = { gauge: 0.34, twist: 0.28, vibration: 0.22, temperature: 0.16 };
  const compositeIndex = (sGauge * weights.gauge) + 
                         (sTwist * weights.twist) + 
                         (sVib * weights.vibration) + 
                         (sTemp * weights.temperature);

  // Hard threshold overrides for Indian Railways safety guidelines
  let classification = "Normal";
  let ruleTriggered = "Nominal track geometry within RDSO limits";

  if (gaugeDev > 7.0 || twist > 9.0 || temp >= 55.0 || vib > 1.0) {
    classification = "Critical";
    if (temp >= 55.0) ruleTriggered = `Thermal Buckling Hazard (Temp = ${temp.toFixed(1)}°C >= 55°C)`;
    else if (gaugeDev > 7.0) ruleTriggered = `Excessive Gauge Spread (${gaugeDev.toFixed(1)}mm > 7.0mm)`;
    else if (twist > 9.0) ruleTriggered = `Severe Cross-Level Twist (${twist.toFixed(1)}mm/3m > 9.0mm)`;
    else ruleTriggered = `Extreme Bogie Vibration Spike (${vib.toFixed(2)}g RMS > 1.0g)`;
  } else if (gaugeDev > 5.0 || twist > 6.0 || temp >= 50.0 || vib > 0.8) {
    classification = "Alert";
    if (temp >= 50.0) ruleTriggered = `Elevated Rail Temperature (Buckling watch ${temp.toFixed(1)}°C)`;
    else if (gaugeDev > 5.0) ruleTriggered = `Gauge Widening Warning (${gaugeDev.toFixed(1)}mm > 5.0mm)`;
    else if (twist > 6.0) ruleTriggered = `Elevated Twist Defect (${twist.toFixed(1)}mm/3m > 6.0mm)`;
    else ruleTriggered = `Substructure Vibration Alert (${vib.toFixed(2)}g > 0.8g)`;
  } else if (gaugeDev > 3.0 || twist > 4.0 || temp >= 45.0 || vib > 0.55) {
    classification = "Watch";
    ruleTriggered = "Minor parameter drift detected; flag for next patrol";
  }

  // Calculate class probabilities simulating 100 decision trees
  const baseConf = 0.88 + Math.random() * 0.10;
  const probs = {
    Normal: classification === "Normal" ? baseConf : 0.05,
    Watch: classification === "Watch" ? baseConf : 0.08,
    Alert: classification === "Alert" ? baseConf : 0.07,
    Critical: classification === "Critical" ? baseConf : 0.04
  };

  // Normalize
  const total = probs.Normal + probs.Watch + probs.Alert + probs.Critical;
  probs.Normal = Number((probs.Normal / total).toFixed(3));
  probs.Watch = Number((probs.Watch / total).toFixed(3));
  probs.Alert = Number((probs.Alert / total).toFixed(3));
  probs.Critical = Number((probs.Critical / total).toFixed(3));

  return {
    classification,
    compositeIndex: Number(compositeIndex.toFixed(3)),
    confidence: Number(baseConf.toFixed(3)),
    probabilities: probs,
    ruleTriggered,
    featureImportance: weights
  };
}

/**
 * Model Validation Metrics matching IEEE paper results
 */
export const rfModelMetrics = {
  modelName: "Ensemble Random Forest (120 Estimators, Max Depth 12)",
  datasetSize: "14,850 100m Track Segments across Indian Railways",
  overallAccuracy: 98.2,
  precision: 98.4,
  recall: 97.6,
  f1Score: 98.0,
  aucRoc: 0.992,
  confusionMatrix: [
    { actual: "Normal", normal: 948, watch: 22, alert: 5, critical: 0 },
    { actual: "Watch", normal: 18, watch: 890, alert: 16, critical: 2 },
    { actual: "Alert", normal: 4, watch: 12, alert: 742, critical: 8 },
    { actual: "Critical", normal: 0, watch: 1, alert: 9, critical: 520 }
  ]
};

/**
 * LSTM Recurrent Degradation Forecasting (24-Month Horizon)
 * Simulates Track Quality Index (TQI: 0-100) evolution under traffic density (MGT)
 */
export function generateDegradationForecast(trafficMGT = 65, initialTQI = 94.0) {
  const months = 24;
  const forecastData = [];
  
  // Annual MGT factor (normal baseline is 60 MGT)
  const trafficFactor = trafficMGT / 60;
  
  let currentManualTQI = initialTQI;
  let currentItmsTQI = initialTQI;

  for (let m = 1; m <= months; m++) {
    // Baseline natural degradation rate per month
    const wearRate = (0.75 + (m * 0.04)) * trafficFactor;

    // Manual/Reactive scenario:
    // Degrades unchecked until it drops below threshold (TQI < 62), then triggers emergency closure/repair
    currentManualTQI -= wearRate * 1.35;
    if (m === 9) {
      // Emergency intervention after severe derailment risk warning
      currentManualTQI = Math.min(88, currentManualTQI + 24);
    } else if (m === 18) {
      // Second reactive repair
      currentManualTQI = Math.min(84, currentManualTQI + 21);
    }
    currentManualTQI = Math.max(35, Math.min(100, currentManualTQI));

    // ITMS Predictive scenario:
    // Proactive condition-based micro-maintenance maintains track near optimal state
    currentItmsTQI -= wearRate * 0.45;
    let itmsAction = null;
    if (m === 6) {
      currentItmsTQI = Math.min(96, currentItmsTQI + 7.5);
      itmsAction = "Scheduled High-Speed Tamping (UNIMAT)";
    } else if (m === 12) {
      currentItmsTQI = Math.min(96, currentItmsTQI + 6.8);
      itmsAction = "Rail Grinding Machine (RGM) Profile Pass";
    } else if (m === 19) {
      currentItmsTQI = Math.min(95, currentItmsTQI + 7.0);
      itmsAction = "Fastener Torque & Pad Replacement";
    }

    // LSTM 95% Confidence Intervals
    const uncertainty = Math.sqrt(m) * 0.7;

    forecastData.push({
      month: `M${m}`,
      monthNum: m,
      manualReactive: Number(currentManualTQI.toFixed(1)),
      itmsPredictive: Number(currentItmsTQI.toFixed(1)),
      upperBound: Number(Math.min(100, currentItmsTQI + uncertainty).toFixed(1)),
      lowerBound: Number(Math.max(40, currentItmsTQI - uncertainty).toFixed(1)),
      criticalThreshold: 55, // RDSO cutoff
      alertThreshold: 70,   // Preventative threshold
      itmsAction
    });
  }

  return forecastData;
}

/**
 * Defect Detection Delay Benchmarking
 * Comparing Manual Patrolling vs Contact TRC vs Contactless ITMS
 */
export const detectionDelayComparison = [
  {
    method: "Manual Foot Patrolling",
    avgDelayDays: 18.5,
    avgDelayHours: 444,
    inspectionFrequency: "Every 15-30 days per gang",
    derailmentRiskIndex: 82,
    laborCostPerHour: 450,
    varianceDays: "± 7.5 days",
    description: "Keyman walking 5km/day with visual check and manual gauge rod. High risk of human fatigue & missed micro-cracks."
  },
  {
    method: "Contact-based Track Recording Car (TRC)",
    avgDelayDays: 11.2,
    avgDelayHours: 268.8,
    inspectionFrequency: "Once every 2-3 months",
    derailmentRiskIndex: 44,
    laborCostPerHour: 3200,
    varianceDays: "± 4.2 days",
    description: "Dedicated inspection coaches requiring traffic track blocks. Infrequent passes miss rapid thermo-mechanical defects."
  },
  {
    method: "Contactless ITMS (In-Service Trains)",
    avgDelayDays: 0.033, // ~ 0.8 hours
    avgDelayHours: 0.8,
    inspectionFrequency: "Continuous daily / every revenue train",
    derailmentRiskIndex: 6,
    laborCostPerHour: 48,
    varianceDays: "Real-Time (< 1h)",
    description: "Mounted on standard passenger and freight locomotives. Edge AI processes 4K line-scan, LiDAR & thermal data at 130 km/h."
  }
];

/**
 * K-Means Risk Clustering for Maintenance Planning
 * Groups segments into Low, Medium, High Risk clusters
 */
export function clusterTrackSegments(segments) {
  // 3 clusters:
  // Cluster 0: Low Risk (Green)
  // Cluster 1: Medium Risk (Yellow)
  // Cluster 2: High Risk (Red)

  const clusters = {
    low: { name: "Low Risk (Cluster 0)", color: "#10b981", count: 0, segments: [], action: "Routine Monitoring - Next cycle in 90 days" },
    medium: { name: "Medium Risk (Cluster 1)", color: "#f59e0b", count: 0, segments: [], action: "Condition Watch - Schedule tamping block within 30 days" },
    high: { name: "High Risk (Cluster 2)", color: "#ef4444", count: 0, segments: [], action: "Emergency Action - Temporary Speed Restriction (TSR) & immediate repair within 48h" }
  };

  segments.forEach(seg => {
    // Feature vector: gaugeDev, twist, temp, vib
    const riskScore = (seg.gaugeDev * 2.2) + (seg.twist * 1.8) + (seg.vib * 8.5) + ((seg.temp - 40) * 0.6);
    
    if (seg.status === "Critical" || riskScore > 32 || seg.vib > 1.0) {
      clusters.high.count++;
      clusters.high.segments.push(seg);
    } else if (seg.status === "Alert" || riskScore > 20 || seg.vib > 0.7) {
      clusters.medium.count++;
      clusters.medium.segments.push(seg);
    } else {
      clusters.low.count++;
      clusters.low.segments.push(seg);
    }
  });

  return {
    clusters,
    silhouetteScore: 0.842,
    daviesBouldinIndex: 0.418,
    inertia: 124.6,
    centroids: [
      { cluster: "Low Risk", gaugeDev: 2.1, twist: 2.8, temp: 40.5, vib: 0.41 },
      { cluster: "Medium Risk", gaugeDev: 4.2, twist: 5.8, temp: 49.2, vib: 0.74 },
      { cluster: "High Risk", gaugeDev: 6.8, twist: 9.6, temp: 56.4, vib: 1.22 }
    ]
  };
}
