// API Service for OpenWeather
// Provides weather, UV index, and air pollution data

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_MAP;

export async function getWeather(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`OpenWeather API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      clouds: data.clouds.all,
      visibility: data.visibility,
      sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
      sunset: new Date(data.sys.sunset * 1000).toISOString(),
      location: data.name
    };
  } catch (error) {
    console.error('OpenWeather API error:', error.message);
    return null;
  }
}

export async function getUVIndex(lat, lon) {
  try {
    // Using One Call API 3.0 for UV data
    const response = await fetch(
      `${BASE_URL}/uvi?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );
    
    if (!response.ok) {
      // Fallback: try using forecast data
      const forecastResponse = await fetch(
        `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      
      if (forecastResponse.ok) {
        // Estimate UV based on weather conditions
        return {
          value: estimateUV(lat),
          risk: getUVRisk(estimateUV(lat)),
          description: 'Estimated based on location'
        };
      }
      throw new Error(`UV API error: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      value: data.value,
      risk: getUVRisk(data.value),
      description: getUVDescription(data.value)
    };
  } catch (error) {
    console.error('UV Index API error:', error.message);
    // Return estimated UV based on latitude
    const estimatedUV = estimateUV(lat);
    return {
      value: estimatedUV,
      risk: getUVRisk(estimatedUV),
      description: 'Estimated value'
    };
  }
}

export async function getAirPollution(lat, lon) {
  try {
    const response = await fetch(
      `${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`Air Pollution API error: ${response.status}`);
    }
    
    const data = await response.json();
    const components = data.list[0].components;
    const aqi = data.list[0].main.aqi;
    
    return {
      aqi: aqi,
      aqiLabel: getAQILabel(aqi),
      aqiColor: getAQIColor(aqi),
      components: {
        co: components.co,
        no: components.no,
        no2: components.no2,
        o3: components.o3,
        so2: components.so2,
        pm2_5: components.pm2_5,
        pm10: components.pm10,
        nh3: components.nh3
      }
    };
  } catch (error) {
    console.error('Air Pollution API error:', error.message);
    return null;
  }
}

// Helper functions
function estimateUV(lat) {
  // Estimate UV based on latitude - higher near equator
  const absLat = Math.abs(lat);
  if (absLat < 20) return 8;
  if (absLat < 35) return 6;
  if (absLat < 50) return 4;
  return 2;
}

function getUVRisk(uv) {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

function getUVDescription(uv) {
  if (uv <= 2) return 'Minimal sun protection needed';
  if (uv <= 5) return 'Wear sunscreen, hat recommended';
  if (uv <= 7) return 'Reduce sun exposure during midday';
  if (uv <= 10) return 'Extra protection needed';
  return 'Avoid sun exposure';
}

function getAQILabel(aqi) {
  const labels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  return labels[aqi - 1] || 'Unknown';
}

function getAQIColor(aqi) {
  const colors = ['#10b981', '#84cc16', '#eab308', '#f97316', '#ef4444'];
  return colors[aqi - 1] || '#6b7280';
}

export default { getWeather, getUVIndex, getAirPollution };
