// Configuration loader - must be imported first in index.js
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from the root project directory
dotenv.config({ path: join(__dirname, '../../.env') });

// Export config object for easy access
export const config = {
  port: process.env.PORT || 3001,
  openaq: process.env.OPENAQ,
  ambee: process.env.AMBEE,
  electricityMaps: process.env.ELECTRICITY_MAPS,
  openweatherMap: process.env.OPENWEATHER_MAP,
  tomtom: process.env.TOMTOM,
  groq: process.env.GROQ
};

// Validate required API keys
const requiredKeys = ['openaq', 'ambee', 'electricityMaps', 'openweatherMap', 'tomtom', 'groq'];
const missingKeys = requiredKeys.filter(key => !config[key]);

if (missingKeys.length > 0) {
  console.warn('⚠️  Warning: Missing API keys:', missingKeys.join(', '));
}

export default config;
