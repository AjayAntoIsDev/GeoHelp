# GeoHelp - Personal Environmental Intelligence Assistant

GeoHelp is a comprehensive environmental intelligence application that helps users understand environmental conditions around them and take meaningful action in their daily lives. It combines real-time environmental data, location awareness, and AI-generated recommendations to improve both personal health and planet impact.

![GeoHelp](https://img.shields.io/badge/GeoHelp-Environmental%20Intelligence-10b981)

## Features

### 🌍 Dashboard
- Real-time Air Quality Index (AQI) monitoring
- UV Index tracking with protection recommendations
- Pollen levels for allergy sufferers
- Carbon intensity of the power grid
- Traffic conditions
- Weather details

### ❤️ Health Advice
- AI-powered personalized health recommendations
- Considers your allergies, health conditions, and lifestyle
- Priority-based advice (high, medium, low)
- Based on current environmental conditions

### 🌱 Eco Actions
- Environmentally-friendly action suggestions
- Carbon impact tracking
- Progress tracking for completed actions
- Real-time grid carbon intensity

### ✅ Daily Checklist
- Personalized daily action items
- Progress tracking with beautiful animations
- Streak tracking for motivation
- Celebration on completion

### 👤 Profile
- Location management with interactive map
- Health profile (allergies, conditions)
- Commute style preferences
- Lifestyle goals
- Dark/Light theme toggle

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **DaisyUI** - Component library
- **React Router DOM** - Navigation
- **Framer Motion** - Animations
- **React-Leaflet** - Interactive maps
- **Heroicons** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Groq SDK** - AI recommendations (LLama 3.3 70B)
- **lowdb** - Local JSON database

### APIs
- **OpenWeather** - Weather, UV, Air Pollution
- **Ambee** - Pollen, Air Quality
- **ElectricityMaps** - Carbon Intensity
- **TomTom** - Traffic Flow
- **OpenAQ** - Air Quality monitoring

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- API keys for the environmental services

### Installation

1. **Clone the repository**
   ```bash
   cd GeoHelp
   ```

2. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   OPENAQ_API_KEY=your_openaq_key
   AMBEE_API_KEY=your_ambee_key
   ELECTRICITY_MAPS_API_KEY=your_electricity_maps_key
   OPENWEATHER_MAP_API_KEY=your_openweather_key
   TOMTOM_API_KEY=your_tomtom_key
   GROQ_API_KEY=your_groq_key
   ```

3. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install server dependencies
   cd server && npm install

   # Install client dependencies
   cd ../client && npm install
   ```

4. **Start the development servers**

   In one terminal (backend):
   ```bash
   cd server
   npm run dev
   ```

   In another terminal (frontend):
   ```bash
   cd client
   npm run dev
   ```

5. **Open the application**
   
   Navigate to `http://localhost:5173` in your browser.

## Project Structure

```
GeoHelp/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context (AppContext)
│   │   ├── pages/          # Page components
│   │   ├── App.jsx         # Main app component
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Global styles
│   ├── public/             # Static assets
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── services/       # API service modules
│   │   │   ├── openweather.js
│   │   │   ├── ambee.js
│   │   │   ├── electricityMaps.js
│   │   │   ├── tomtom.js
│   │   │   ├── openaq.js
│   │   │   ├── groq.js
│   │   │   └── database.js
│   │   ├── routes/         # API routes
│   │   │   ├── environment.js
│   │   │   ├── llm.js
│   │   │   ├── user.js
│   │   │   └── checklist.js
│   │   └── index.js        # Server entry point
│   ├── data/
│   │   └── db.json         # Local database
│   └── package.json
│
├── .env                    # Environment variables
├── package.json            # Root package.json
└── README.md
```

## API Endpoints

### Environment
- `GET /api/environment?lat=XX&lon=YY` - Get aggregated environmental data

### LLM Recommendations
- `POST /api/llm/recommend` - Get AI-generated recommendations
  ```json
  {
    "environmentData": { ... },
    "userProfile": { ... }
  }
  ```

### User Profile
- `GET /api/user/:id` - Get user profile
- `POST /api/user` - Create user profile
- `PUT /api/user/:id` - Update user profile
- `DELETE /api/user/:id` - Delete user profile

### Checklist
- `GET /api/checklist/:userId` - Get user's checklist
- `POST /api/checklist` - Create checklist item
- `PUT /api/checklist/:id` - Update checklist item
- `DELETE /api/checklist/:id` - Delete checklist item

## User Flow

1. **Onboarding**
   - Welcome screen with app introduction
   - Name input
   - Location selection (GPS or map click)
   - Allergy selection
   - Health conditions
   - Commute style
   - Lifestyle goals

2. **Dashboard**
   - View current environmental conditions
   - See alerts and warnings
   - Pull to refresh

3. **Health Advice**
   - View personalized health recommendations
   - Based on current conditions and profile

4. **Eco Actions**
   - View eco-friendly suggestions
   - Track completed actions
   - See carbon impact

5. **Checklist**
   - Complete daily tasks
   - Track progress and streaks

6. **Profile**
   - Update settings
   - Modify health profile
   - Change location
   - Toggle theme

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Environmental data providers (OpenWeather, Ambee, ElectricityMaps, TomTom, OpenAQ)
- Groq for AI capabilities
- The open-source community for the amazing tools
