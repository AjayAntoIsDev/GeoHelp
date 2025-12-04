// API Service for TomTom Traffic API
// https://developer.tomtom.com/documentation

const BASE_URL = 'https://api.tomtom.com/traffic';
const API_KEY = process.env.TOMTOM;

export async function getTrafficFlow(lat, lon) {
  try {
    // Traffic Flow Segment Data - using json format
    // Format: /services/{version}/flowSegmentData/{style}/{zoom}/json?key={key}&point={lat},{lon}
    const response = await fetch(
      `${BASE_URL}/services/4/flowSegmentData/absolute/10/json?key=${API_KEY}&point=${lat},${lon}&unit=KMPH`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('TomTom Traffic API response:', errorText);
      throw new Error(`TomTom Traffic API error: ${response.status}`);
    }
    
    const data = await response.json();
    const flow = data.flowSegmentData;
    
    const congestionLevel = calculateCongestionLevel(
      flow.currentSpeed,
      flow.freeFlowSpeed
    );
    
    return {
      currentSpeed: flow.currentSpeed,
      freeFlowSpeed: flow.freeFlowSpeed,
      currentTravelTime: flow.currentTravelTime,
      freeFlowTravelTime: flow.freeFlowTravelTime,
      confidence: flow.confidence,
      roadClosure: flow.roadClosure || false,
      congestionLevel: congestionLevel.level,
      congestionPercent: congestionLevel.percent,
      congestionColor: congestionLevel.color,
      recommendation: getTrafficRecommendation(congestionLevel.level),
      coordinates: flow.coordinates
    };
  } catch (error) {
    console.error('TomTom Traffic API error:', error.message);
    return getDefaultTrafficData();
  }
}

export async function getTrafficIncidents(lat, lon, radius = 5000) {
  try {
    // Calculate bounding box from center point
    const bbox = calculateBoundingBox(lat, lon, radius);
    
    // Incidents API v5
    const response = await fetch(
      `${BASE_URL}/services/5/incidentDetails?key=${API_KEY}&bbox=${bbox}&fields={incidents{type,geometry{type,coordinates},properties{iconCategory,magnitudeOfDelay,events{description,code},startTime,endTime}}}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('TomTom Incidents API response:', errorText);
      throw new Error(`TomTom Incidents API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.incidents && data.incidents.length > 0) {
      return data.incidents.slice(0, 5).map(incident => ({
        type: incident.type,
        category: incident.properties?.iconCategory,
        delay: incident.properties?.magnitudeOfDelay,
        description: incident.properties?.events?.[0]?.description || 'Traffic incident',
        startTime: incident.properties?.startTime,
        endTime: incident.properties?.endTime,
        coordinates: incident.geometry?.coordinates
      }));
    }
    
    return [];
  } catch (error) {
    console.error('TomTom Incidents API error:', error.message);
    return [];
  }
}

// Helper functions
function calculateCongestionLevel(currentSpeed, freeFlowSpeed) {
  if (!currentSpeed || !freeFlowSpeed) {
    return { level: 'Unknown', percent: 0, color: '#6b7280' };
  }
  
  const ratio = currentSpeed / freeFlowSpeed;
  const congestionPercent = Math.round((1 - ratio) * 100);
  
  if (ratio >= 0.9) {
    return { level: 'Free Flow', percent: congestionPercent, color: '#10b981' };
  }
  if (ratio >= 0.7) {
    return { level: 'Light', percent: congestionPercent, color: '#84cc16' };
  }
  if (ratio >= 0.5) {
    return { level: 'Moderate', percent: congestionPercent, color: '#eab308' };
  }
  if (ratio >= 0.3) {
    return { level: 'Heavy', percent: congestionPercent, color: '#f97316' };
  }
  return { level: 'Severe', percent: congestionPercent, color: '#ef4444' };
}

function getTrafficRecommendation(level) {
  const recommendations = {
    'Free Flow': 'Roads are clear - great time to travel',
    'Light': 'Minor delays expected - normal commute conditions',
    'Moderate': 'Consider alternative routes or timing',
    'Heavy': 'Significant delays - work from home if possible',
    'Severe': 'Avoid travel if possible - major congestion',
    'Unknown': 'Unable to determine traffic conditions'
  };
  return recommendations[level] || recommendations['Unknown'];
}

function calculateBoundingBox(lat, lon, radiusMeters) {
  // Approximate degrees per meter at given latitude
  const latDelta = radiusMeters / 111320;
  const lonDelta = radiusMeters / (111320 * Math.cos(lat * Math.PI / 180));
  
  return `${lon - lonDelta},${lat - latDelta},${lon + lonDelta},${lat + latDelta}`;
}

function getDefaultTrafficData() {
  return {
    currentSpeed: null,
    freeFlowSpeed: null,
    currentTravelTime: null,
    freeFlowTravelTime: null,
    confidence: 0,
    roadClosure: false,
    congestionLevel: 'Unknown',
    congestionPercent: 0,
    congestionColor: '#6b7280',
    recommendation: 'Traffic data unavailable',
    coordinates: null
  };
}

export default { getTrafficFlow, getTrafficIncidents };
