// API Service for Ambee - Pollen and Environmental Data
// https://docs.ambeedata.com/

const BASE_URL = 'https://api.ambeedata.com';
const API_KEY = process.env.AMBEE;

export async function getPollenData(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/latest/pollen/by-lat-lng?lat=${lat}&lng=${lon}`,
      {
        headers: {
          'x-api-key': API_KEY,
          'Content-type': 'application/json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Ambee Pollen API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      const pollenData = data.data[0];
      return {
        count: {
          grass: pollenData.Count?.grass_pollen || 0,
          tree: pollenData.Count?.tree_pollen || 0,
          weed: pollenData.Count?.weed_pollen || 0
        },
        risk: {
          grass: pollenData.Risk?.grass_pollen || 'Low',
          tree: pollenData.Risk?.tree_pollen || 'Low',
          weed: pollenData.Risk?.weed_pollen || 'Low'
        },
        species: pollenData.Species || {},
        overallRisk: calculateOverallRisk(pollenData.Risk),
        updatedAt: pollenData.updatedAt || new Date().toISOString()
      };
    }
    
    return getDefaultPollenData();
  } catch (error) {
    console.error('Ambee Pollen API error:', error.message);
    return getDefaultPollenData();
  }
}

export async function getAirQuality(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/latest/by-lat-lng?lat=${lat}&lng=${lon}`,
      {
        headers: {
          'x-api-key': API_KEY,
          'Content-type': 'application/json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Ambee Air Quality API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.stations && data.stations.length > 0) {
      const station = data.stations[0];
      return {
        aqi: station.AQI,
        aqiLabel: getAQILabel(station.AQI),
        aqiColor: getAQIColor(station.AQI),
        pollutants: {
          pm25: station.PM25,
          pm10: station.PM10,
          no2: station.NO2,
          so2: station.SO2,
          co: station.CO,
          o3: station.OZONE
        },
        source: station.sourceName,
        city: station.city,
        updatedAt: station.updatedAt
      };
    }
    
    return null;
  } catch (error) {
    console.error('Ambee Air Quality API error:', error.message);
    return null;
  }
}

// Helper functions
function calculateOverallRisk(risk) {
  if (!risk) return 'Low';
  
  const riskLevels = { 'Low': 1, 'Moderate': 2, 'High': 3, 'Very High': 4 };
  const risks = [
    riskLevels[risk.grass_pollen] || 1,
    riskLevels[risk.tree_pollen] || 1,
    riskLevels[risk.weed_pollen] || 1
  ];
  
  const maxRisk = Math.max(...risks);
  const riskNames = ['Low', 'Moderate', 'High', 'Very High'];
  return riskNames[maxRisk - 1] || 'Low';
}

function getDefaultPollenData() {
  return {
    count: { grass: 0, tree: 0, weed: 0 },
    risk: { grass: 'Low', tree: 'Low', weed: 'Low' },
    species: {},
    overallRisk: 'Low',
    updatedAt: new Date().toISOString()
  };
}

function getAQILabel(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

function getAQIColor(aqi) {
  if (aqi <= 50) return '#10b981';
  if (aqi <= 100) return '#84cc16';
  if (aqi <= 150) return '#eab308';
  if (aqi <= 200) return '#f97316';
  if (aqi <= 300) return '#dc2626';
  return '#7c2d12';
}

export default { getPollenData, getAirQuality };
