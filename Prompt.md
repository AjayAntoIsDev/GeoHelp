The app GeoHelp is a personal environmental intelligence assistant that helps users understand the environmental conditions around them and take meaningful action in their daily lives. It combines real-time environmental data, location awareness, and AI-generated recommendations to improve both personal health and planet impact.

# Userflow

## **1. Onboarding**

### **1.1 User opens the app**

* App shows onboarding screens (what the app does).

### **1.2 User enters their location**

A map using leaflet will be shown for the user to select their location or they can allow geolocation access.

---

## **2. User enters optional personal info**

Includes:

* Allergies (pollen, dust)
* Asthma/RH issues
* Commute style (car, bus, bike, walking)
* Lifestyle goals (health / eco-friendly)

---

## **3. Dashboard Loads**

### **3.1 App triggers environmental data fetch**

Frontend calls:

```
GET /api/environment?lat=XX&lon=YY
```

---

## **4. Backend Aggregates Environmental Data**

The backend sequentially (or parallel using async) calls:

| Data Type          | Source          |
| ------------------ | --------------- |
| Air Quality        | OpenAQ or Ambee |
| Pollen             | Ambee           |
| Weather            | OpenWeather     |
| UV Index           | OpenWeather     |
| Carbon Intensity   | ElectricityMaps |
| Traffic Congestion | TomTom          |
| Recycling Centers  | Google Places   |
| Fire Hazards       | NASA FIRMS      |

### **Backend Output JSON (aggregated):**

```
{
  "location": {...},
  "air": {...},
  "pollen": {...},
  "weather": {...},
  "uv": ...,
  "carbon": ...,
  "traffic": {...},
  "recycling": [...],
  "fires": [...]
}
```

---

## **5. Backend sends aggregated JSON to LLM**

Backend calls Groq LLM:

```
POST /api/llm/recommend
{
  "user_profile": {...},
  "environment": {...}
}
```

### **LLM must return:**

```
{
  "health_recommendations": [...],
  "environment_actions": [...],
  "daily_checklist": [...],
  "risk_levels": {...}
}
```

---

## **6. Display results on UI**

Frontend pages:

### **6.1 Dashboard page**

Shows:

* AQI
* Pollen
* Weather
* Carbon intensity
* Traffic level
* Fire/alerts

### **6.2 Health Advice page**

Shows AI-generated:

* What to avoid today
* When to go outside
* Heat/UV risks
* Mask/ventilation recommendations

### **6.3 Eco Actions page**

Daily AI actions such as:

* Best time to charge EV
* Suggested green commute
* Recycling suggestions
* Water-saving tips

### **6.4 Checklist page**

A simple checkable list:

* Items disappear or get checked
* Backend saves progress



# Technology stack

Use React for frontend, Node.js/Express for backend,any simple no-sql local db for DB, Leaflet for maps, Groq LLM for AI, and various environmental APIs as data sources.
For styling use Tailwind CSS and DaisyUI.


# API Endpoints
{
  "apis": [
    {
      "name": "OpenAQ",
      "description": "Global air quality (PM2.5, PM10, NO2, CO, O3) with India coverage",
      "docs": "https://docs.openaq.org",
      "api_key_required": true
    },
    {
      "name": "Ambee",
      "description": "Pollen, air quality, weather, environmental data; strong India coverage",
      "docs": "https://docs.ambeedata.com/",
      "api_key_required": true
    },
    {
      "name": "ElectricityMaps",
      "description": "Carbon intensity & grid energy mix for all regions (IN included)",
      "docs": "https://app.electricitymaps.com/developer-hub/api/getting-started#geolocation",
      "api_key_required": true
    },
    {
      "name": "OpenWeather",
      "description": "Weather, UV index, air pollution, environmental data",
      "docs": "https://openweathermap.org/api",
      "api_key_required": true
    },
    {
      "name": "TomTom Traffic API",
      "description": "Traffic flow, congestion, routing — proxy for noise/urban activity",
      "docs": "https://developer.tomtom.com/documentation",
      "api_key_required": true
    }
  ]
}


You are to read the docs for each API to get all the data you need.
All the API keys are in the .env file. including Groq LLM key.

You can add or modify the features or APIs if needed.
Make sure the end product is a fully functional app.

Try to make the app looks clean and modern. with a dash of animation where needed.