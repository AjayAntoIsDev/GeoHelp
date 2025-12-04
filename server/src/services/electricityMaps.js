// API Service for ElectricityMaps - Carbon Intensity Data
// https://app.electricitymaps.com/developer-hub/api

const BASE_URL = 'https://api.electricitymap.org/v3';
const API_KEY = process.env.ELECTRICITY_MAPS;

export async function getCarbonIntensity(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/carbon-intensity/latest?lat=${lat}&lon=${lon}`,
      {
        headers: {
          'auth-token': API_KEY
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`ElectricityMaps API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      carbonIntensity: data.carbonIntensity,
      unit: 'gCO2eq/kWh',
      zone: data.zone,
      datetime: data.datetime,
      fossilFuelPercentage: data.fossilFuelPercentage || null,
      renewablePercentage: data.renewablePercentage || null,
      level: getCarbonLevel(data.carbonIntensity),
      color: getCarbonColor(data.carbonIntensity),
      recommendation: getCarbonRecommendation(data.carbonIntensity)
    };
  } catch (error) {
    console.error('ElectricityMaps API error:', error.message);
    // Return estimated data based on typical values
    return getEstimatedCarbonData(lat, lon);
  }
}

export async function getPowerBreakdown(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/power-breakdown/latest?lat=${lat}&lon=${lon}`,
      {
        headers: {
          'auth-token': API_KEY
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`ElectricityMaps Power Breakdown API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      zone: data.zone,
      datetime: data.datetime,
      powerConsumptionBreakdown: data.powerConsumptionBreakdown,
      powerProductionBreakdown: data.powerProductionBreakdown,
      fossilFreePercentage: data.fossilFreePercentage,
      renewablePercentage: data.renewablePercentage
    };
  } catch (error) {
    console.error('ElectricityMaps Power Breakdown API error:', error.message);
    return null;
  }
}

// Helper functions
function getCarbonLevel(intensity) {
  if (intensity <= 100) return 'Very Low';
  if (intensity <= 250) return 'Low';
  if (intensity <= 400) return 'Moderate';
  if (intensity <= 600) return 'High';
  return 'Very High';
}

function getCarbonColor(intensity) {
  if (intensity <= 100) return '#10b981';
  if (intensity <= 250) return '#84cc16';
  if (intensity <= 400) return '#eab308';
  if (intensity <= 600) return '#f97316';
  return '#ef4444';
}

function getCarbonRecommendation(intensity) {
  if (intensity <= 100) {
    return 'Great time to charge EVs and run energy-intensive appliances';
  }
  if (intensity <= 250) {
    return 'Good time for moderate energy use';
  }
  if (intensity <= 400) {
    return 'Consider postponing high-energy activities';
  }
  if (intensity <= 600) {
    return 'Reduce energy consumption if possible';
  }
  return 'Minimize energy usage - grid is carbon intensive';
}

function getEstimatedCarbonData(lat, lon) {
  // Estimate based on typical regional values
  // India tends to have higher carbon intensity
  const isIndia = lat >= 8 && lat <= 37 && lon >= 68 && lon <= 97;
  const estimatedIntensity = isIndia ? 450 : 300;
  
  return {
    carbonIntensity: estimatedIntensity,
    unit: 'gCO2eq/kWh',
    zone: 'estimated',
    datetime: new Date().toISOString(),
    fossilFuelPercentage: isIndia ? 70 : 50,
    renewablePercentage: isIndia ? 20 : 35,
    level: getCarbonLevel(estimatedIntensity),
    color: getCarbonColor(estimatedIntensity),
    recommendation: getCarbonRecommendation(estimatedIntensity),
    isEstimated: true
  };
}

export default { getCarbonIntensity, getPowerBreakdown };
