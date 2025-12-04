// API Service for OpenAQ - Air Quality Data
// https://docs.openaq.org
// Using API v3 (v2 was retired on January 31, 2025)

const BASE_URL = 'https://api.openaq.org/v3';
const API_KEY = process.env.OPENAQ;

export async function getAirQuality(lat, lon, radius = 25000) {
  try {
    // OpenAQ v3 uses coordinates=lat,lon and radius parameters
    // Coordinates format: latitude,longitude
    const response = await fetch(
      `${BASE_URL}/locations?coordinates=${lat},${lon}&radius=${radius}&limit=5`,
      {
        headers: {
          'X-API-Key': API_KEY
        }
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAQ API error: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const location = data.results[0];
      
      // Get latest measurements for this location
      const measurements = await getLatestMeasurements(location.id);
      
      return {
        locationId: location.id,
        locationName: location.name,
        city: location.locality || 'Unknown',
        country: location.country?.name || 'Unknown',
        distance: location.distance,
        coordinates: location.coordinates,
        measurements: measurements,
        aqi: calculateAQI(measurements),
        lastUpdated: location.datetimeLast?.utc || new Date().toISOString(),
        source: location.provider?.name || 'OpenAQ'
      };
    }
    
    return null;
  } catch (error) {
    console.error('OpenAQ API error:', error.message);
    return null;
  }
}

async function getLatestMeasurements(locationId) {
  try {
    // v3 uses /locations/{id}/latest endpoint
    const response = await fetch(
      `${BASE_URL}/locations/${locationId}/latest`,
      {
        headers: {
          'X-API-Key': API_KEY
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`OpenAQ Measurements API error: ${response.status}`);
    }
    
    const data = await response.json();
    const measurements = {};
    
    if (data.results && data.results.length > 0) {
      // In v3, results are individual sensor readings
      // We need to get sensor info to map to parameter names
      for (const result of data.results) {
        // Get sensor details to know which parameter
        const sensorInfo = await getSensorInfo(result.sensorsId);
        if (sensorInfo) {
          measurements[sensorInfo.parameter] = {
            value: result.value,
            unit: sensorInfo.units,
            lastUpdated: result.datetime?.utc
          };
        }
      }
    }
    
    return measurements;
  } catch (error) {
    console.error('OpenAQ Measurements API error:', error.message);
    return {};
  }
}

// Cache for sensor info to avoid repeated API calls
const sensorCache = new Map();

async function getSensorInfo(sensorId) {
  if (sensorCache.has(sensorId)) {
    return sensorCache.get(sensorId);
  }
  
  try {
    const response = await fetch(
      `${BASE_URL}/sensors/${sensorId}`,
      {
        headers: {
          'X-API-Key': API_KEY
        }
      }
    );
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const sensor = data.results[0];
      const info = {
        parameter: sensor.parameter?.name,
        units: sensor.parameter?.units,
        displayName: sensor.parameter?.displayName
      };
      sensorCache.set(sensorId, info);
      return info;
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Calculate AQI based on available measurements
function calculateAQI(measurements) {
  // Priority: PM2.5 > PM10 > O3 > NO2 > CO
  const pm25 = measurements.pm25?.value;
  const pm10 = measurements.pm10?.value;
  const o3 = measurements.o3?.value;
  const no2 = measurements.no2?.value;
  
  let aqi = 0;
  let primaryPollutant = 'Unknown';
  
  if (pm25 !== undefined) {
    aqi = calculatePM25AQI(pm25);
    primaryPollutant = 'PM2.5';
  } else if (pm10 !== undefined) {
    aqi = calculatePM10AQI(pm10);
    primaryPollutant = 'PM10';
  } else if (o3 !== undefined) {
    aqi = calculateO3AQI(o3);
    primaryPollutant = 'O3';
  } else if (no2 !== undefined) {
    aqi = calculateNO2AQI(no2);
    primaryPollutant = 'NO2';
  }
  
  return {
    value: Math.round(aqi),
    label: getAQILabel(aqi),
    color: getAQIColor(aqi),
    primaryPollutant
  };
}

// AQI calculation functions based on EPA standards
function calculatePM25AQI(concentration) {
  const breakpoints = [
    [0, 12, 0, 50],
    [12.1, 35.4, 51, 100],
    [35.5, 55.4, 101, 150],
    [55.5, 150.4, 151, 200],
    [150.5, 250.4, 201, 300],
    [250.5, 500.4, 301, 500]
  ];
  return linearInterpolation(concentration, breakpoints);
}

function calculatePM10AQI(concentration) {
  const breakpoints = [
    [0, 54, 0, 50],
    [55, 154, 51, 100],
    [155, 254, 101, 150],
    [255, 354, 151, 200],
    [355, 424, 201, 300],
    [425, 604, 301, 500]
  ];
  return linearInterpolation(concentration, breakpoints);
}

function calculateO3AQI(concentration) {
  // O3 in ppb, convert from µg/m³ if needed
  const ppb = concentration < 1 ? concentration * 1000 : concentration;
  const breakpoints = [
    [0, 54, 0, 50],
    [55, 70, 51, 100],
    [71, 85, 101, 150],
    [86, 105, 151, 200],
    [106, 200, 201, 300]
  ];
  return linearInterpolation(ppb, breakpoints);
}

function calculateNO2AQI(concentration) {
  // NO2 in ppb
  const breakpoints = [
    [0, 53, 0, 50],
    [54, 100, 51, 100],
    [101, 360, 101, 150],
    [361, 649, 151, 200],
    [650, 1249, 201, 300]
  ];
  return linearInterpolation(concentration, breakpoints);
}

function linearInterpolation(concentration, breakpoints) {
  for (const [cLow, cHigh, iLow, iHigh] of breakpoints) {
    if (concentration >= cLow && concentration <= cHigh) {
      return ((iHigh - iLow) / (cHigh - cLow)) * (concentration - cLow) + iLow;
    }
  }
  return breakpoints[breakpoints.length - 1][3]; // Return max AQI if above all breakpoints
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

export default { getAirQuality };
