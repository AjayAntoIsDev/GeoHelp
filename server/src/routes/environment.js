// Environment Routes - Aggregates environmental data from multiple sources
import { Router } from 'express';
import { getWeather, getUVIndex, getAirPollution } from '../services/openweather.js';
import { getPollenData, getAirQuality as getAmbeeAirQuality } from '../services/ambee.js';
import { getCarbonIntensity } from '../services/electricityMaps.js';
import { getTrafficFlow, getTrafficIncidents } from '../services/tomtom.js';
import { getAirQuality as getOpenAQAirQuality } from '../services/openaq.js';

const router = Router();

// GET /api/environment?lat=XX&lon=YY
router.get('/', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Missing required parameters: lat and lon' 
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ 
        error: 'Invalid coordinates: lat and lon must be numbers' 
      });
    }
    
    console.log(`Fetching environmental data for: ${latitude}, ${longitude}`);
    
    // Fetch all data in parallel for better performance
    const [
      weather,
      uvIndex,
      openWeatherAir,
      pollen,
      ambeeAir,
      openaqAir,
      carbon,
      traffic,
      incidents
    ] = await Promise.all([
      getWeather(latitude, longitude),
      getUVIndex(latitude, longitude),
      getAirPollution(latitude, longitude),
      getPollenData(latitude, longitude),
      getAmbeeAirQuality(latitude, longitude),
      getOpenAQAirQuality(latitude, longitude),
      getCarbonIntensity(latitude, longitude),
      getTrafficFlow(latitude, longitude),
      getTrafficIncidents(latitude, longitude)
    ]);
    
    // Combine air quality data from multiple sources
    // Priority: Ambee > OpenAQ > OpenWeather
    const airQuality = ambeeAir || openaqAir || openWeatherAir || {
      aqi: null,
      aqiLabel: 'Unknown',
      aqiColor: '#6b7280',
      source: 'unavailable'
    };
    
    // Build aggregated response
    const environmentData = {
      location: {
        latitude,
        longitude,
        name: weather?.location || 'Unknown',
        timestamp: new Date().toISOString()
      },
      weather: weather ? {
        temperature: weather.temperature,
        feelsLike: weather.feelsLike,
        humidity: weather.humidity,
        pressure: weather.pressure,
        description: weather.description,
        icon: weather.icon,
        windSpeed: weather.windSpeed,
        clouds: weather.clouds,
        visibility: weather.visibility,
        sunrise: weather.sunrise,
        sunset: weather.sunset
      } : null,
      air: {
        aqi: airQuality.aqi,
        aqiLabel: airQuality.aqiLabel,
        aqiColor: airQuality.aqiColor,
        source: airQuality.source || 'multiple',
        pollutants: airQuality.pollutants || airQuality.components || {}
      },
      pollen: pollen ? {
        count: pollen.count,
        risk: pollen.risk,
        overallRisk: pollen.overallRisk,
        species: pollen.species
      } : null,
      uv: uvIndex ? {
        value: uvIndex.value,
        risk: uvIndex.risk,
        description: uvIndex.description
      } : null,
      carbon: carbon ? {
        intensity: carbon.carbonIntensity,
        unit: carbon.unit,
        level: carbon.level,
        color: carbon.color,
        recommendation: carbon.recommendation,
        renewablePercentage: carbon.renewablePercentage,
        fossilFuelPercentage: carbon.fossilFuelPercentage
      } : null,
      traffic: traffic ? {
        congestionLevel: traffic.congestionLevel,
        congestionPercent: traffic.congestionPercent,
        congestionColor: traffic.congestionColor,
        currentSpeed: traffic.currentSpeed,
        freeFlowSpeed: traffic.freeFlowSpeed,
        recommendation: traffic.recommendation,
        incidents: incidents || []
      } : null,
      alerts: generateAlerts({ weather, airQuality, pollen, uvIndex, traffic })
    };
    
    res.json(environmentData);
    
  } catch (error) {
    console.error('Environment route error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch environmental data',
      message: error.message 
    });
  }
});

// Generate alerts based on environmental conditions
function generateAlerts(data) {
  const alerts = [];
  
  // Air quality alerts
  if (data.airQuality?.aqi > 150) {
    alerts.push({
      type: 'air_quality',
      severity: data.airQuality.aqi > 200 ? 'high' : 'moderate',
      title: 'Poor Air Quality',
      message: `AQI is ${data.airQuality.aqi}. Consider limiting outdoor activities.`,
      icon: '😷'
    });
  }
  
  // Pollen alerts
  if (data.pollen?.overallRisk === 'High' || data.pollen?.overallRisk === 'Very High') {
    alerts.push({
      type: 'pollen',
      severity: 'moderate',
      title: 'High Pollen Count',
      message: 'Pollen levels are elevated. Allergy sufferers should take precautions.',
      icon: '🌸'
    });
  }
  
  // UV alerts
  if (data.uvIndex?.value > 7) {
    alerts.push({
      type: 'uv',
      severity: data.uvIndex.value > 10 ? 'high' : 'moderate',
      title: 'High UV Index',
      message: `UV index is ${data.uvIndex.value}. ${data.uvIndex.description}`,
      icon: '☀️'
    });
  }
  
  // Weather alerts
  if (data.weather?.temperature > 35) {
    alerts.push({
      type: 'heat',
      severity: 'high',
      title: 'Extreme Heat',
      message: 'Very high temperatures. Stay hydrated and avoid prolonged sun exposure.',
      icon: '🌡️'
    });
  }
  
  if (data.weather?.temperature < 5) {
    alerts.push({
      type: 'cold',
      severity: 'moderate',
      title: 'Cold Weather',
      message: 'Dress warmly and limit outdoor exposure.',
      icon: '❄️'
    });
  }
  
  // Traffic alerts
  if (data.traffic?.congestionLevel === 'Heavy' || data.traffic?.congestionLevel === 'Severe') {
    alerts.push({
      type: 'traffic',
      severity: data.traffic.congestionLevel === 'Severe' ? 'high' : 'moderate',
      title: 'Heavy Traffic',
      message: data.traffic.recommendation,
      icon: '🚗'
    });
  }
  
  return alerts;
}

export default router;
