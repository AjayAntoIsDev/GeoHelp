import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { 
  MapPinIcon, 
  ArrowRightIcon,
  ArrowLeftIcon,
  SparklesIcon,
  HeartIcon,
  GlobeAltIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

// Fix Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lon: e.latlng.lng });
    },
  });

  return position ? (
    <Marker position={[position.lat, position.lon]} icon={customIcon} />
  ) : null;
}

const allergyOptions = [
  'Pollen', 'Dust', 'Mold', 'Pet Dander', 'Grass', 'Trees', 'Ragweed'
];

const healthOptions = [
  'Asthma', 'COPD', 'Heart Condition', 'Migraines', 'Skin Sensitivity', 'None'
];

const commuteOptions = [
  { value: 'walk', label: '🚶 Walking', icon: '🚶' },
  { value: 'bike', label: '🚴 Cycling', icon: '🚴' },
  { value: 'car', label: '🚗 Driving', icon: '🚗' },
  { value: 'public', label: '🚌 Public Transit', icon: '🚌' },
  { value: 'wfh', label: '🏠 Work from Home', icon: '🏠' },
];

const lifestyleOptions = [
  { value: 'outdoor', label: 'Outdoor Activities' },
  { value: 'fitness', label: 'Fitness & Exercise' },
  { value: 'eco', label: 'Eco-Conscious Living' },
  { value: 'gardening', label: 'Gardening' },
  { value: 'family', label: 'Family & Kids' },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [userData, setUserData] = useState({
    name: '',
    location: null,
    locationName: '',
    profile: {
      allergies: [],
      healthConditions: [],
      commuteStyle: '',
      lifestyle: [],
    }
  });
  const [isLocating, setIsLocating] = useState(false);

  const handleGetLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          setUserData(prev => ({ ...prev, location }));
          
          // Reverse geocode
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${location.lat}&lon=${location.lon}&format=json`
            );
            const data = await response.json();
            setUserData(prev => ({ 
              ...prev, 
              locationName: data.address?.city || data.address?.town || data.display_name?.split(',')[0] || 'Selected Location'
            }));
          } catch (e) {
            console.error('Geocoding error:', e);
          }
          setIsLocating(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setIsLocating(false);
        }
      );
    }
  };

  const handleMapClick = async (location) => {
    setUserData(prev => ({ ...prev, location }));
    
    // Reverse geocode
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${location.lat}&lon=${location.lon}&format=json`
      );
      const data = await response.json();
      setUserData(prev => ({ 
        ...prev, 
        locationName: data.address?.city || data.address?.town || data.display_name?.split(',')[0] || 'Selected Location'
      }));
    } catch (e) {
      console.error('Geocoding error:', e);
    }
  };

  const toggleArrayItem = (field, item) => {
    setUserData(prev => {
      const current = prev.profile[field];
      const updated = current.includes(item)
        ? current.filter(i => i !== item)
        : [...current, item];
      return {
        ...prev,
        profile: { ...prev.profile, [field]: updated }
      };
    });
  };

  const handleComplete = () => {
    onComplete(userData);
  };

  const steps = [
    // Welcome
    {
      title: 'Welcome to GeoHelp',
      content: (
        <div className="text-center space-y-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="w-32 h-32 mx-auto bg-gradient-to-br from-primary to-secondary rounded-3xl flex items-center justify-center shadow-lg"
          >
            <GlobeAltIcon className="w-16 h-16 text-white" />
          </motion.div>
          
          <div>
            <h2 className="text-2xl font-bold text-base-content mb-3">
              Your Personal Environmental Assistant
            </h2>
            <p className="text-base-content/60">
              Get real-time insights about air quality, pollen, weather, and more. 
              Receive personalized recommendations for your health and eco-conscious living.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { icon: <HeartIcon className="w-6 h-6" />, label: 'Health Tips' },
              { icon: <GlobeAltIcon className="w-6 h-6" />, label: 'Eco Actions' },
              { icon: <SparklesIcon className="w-6 h-6" />, label: 'AI Powered' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="bg-base-200 rounded-xl p-4 text-center"
              >
                <div className="text-primary mb-2 flex justify-center">{item.icon}</div>
                <p className="text-xs text-base-content/70">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )
    },
    // Name
    {
      title: "What's your name?",
      content: (
        <div className="space-y-6">
          <p className="text-base-content/60 text-center">
            Let's personalize your experience
          </p>
          <input
            type="text"
            placeholder="Enter your name"
            value={userData.name}
            onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
            className="input input-bordered w-full text-lg text-center"
            autoFocus
          />
        </div>
      )
    },
    // Location
    {
      title: 'Set Your Location',
      content: (
        <div className="flex flex-col h-[calc(100vh-200px)]">
          <p className="text-base-content/60 text-center text-sm mb-4">
            Click on the map or use your current location
          </p>
          
          <button
            onClick={handleGetLocation}
            disabled={isLocating}
            className="btn btn-primary btn-block gap-2 mb-4"
          >
            {isLocating ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              <MapPinIcon className="w-5 h-5" />
            )}
            {isLocating ? 'Getting location...' : 'Use Current Location'}
          </button>

          <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-base-300">
            <MapContainer
              center={userData.location ? [userData.location.lat, userData.location.lon] : [40.7128, -74.006]}
              zoom={userData.location ? 13 : 4}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationMarker 
                position={userData.location} 
                setPosition={handleMapClick} 
              />
            </MapContainer>
          </div>

          {userData.locationName && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-primary/10 text-primary rounded-xl p-3 text-center mt-4"
            >
              <MapPinIcon className="w-5 h-5 inline mr-2" />
              {userData.locationName}
            </motion.div>
          )}
        </div>
      )
    },
    // Allergies
    {
      title: 'Any Allergies?',
      content: (
        <div className="space-y-4">
          <p className="text-base-content/60 text-center text-sm">
            Select any environmental allergies you have
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {allergyOptions.map((allergy) => (
              <motion.button
                key={allergy}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleArrayItem('allergies', allergy)}
                className={`btn btn-sm ${
                  userData.profile.allergies.includes(allergy)
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {allergy}
              </motion.button>
            ))}
          </div>
        </div>
      )
    },
    // Health
    {
      title: 'Health Conditions',
      content: (
        <div className="space-y-4">
          <p className="text-base-content/60 text-center text-sm">
            Help us provide better recommendations
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {healthOptions.map((condition) => (
              <motion.button
                key={condition}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleArrayItem('healthConditions', condition)}
                className={`btn btn-sm ${
                  userData.profile.healthConditions.includes(condition)
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {condition}
              </motion.button>
            ))}
          </div>
        </div>
      )
    },
    // Commute
    {
      title: 'How do you commute?',
      content: (
        <div className="space-y-4">
          <p className="text-base-content/60 text-center text-sm">
            We'll tailor traffic and eco recommendations
          </p>
          <div className="grid grid-cols-2 gap-3">
            {commuteOptions.map((option) => (
              <motion.button
                key={option.value}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUserData(prev => ({
                  ...prev,
                  profile: { ...prev.profile, commuteStyle: option.value }
                }))}
                className={`btn h-auto py-4 flex-col gap-1 ${
                  userData.profile.commuteStyle === option.value
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                <span className="text-2xl">{option.icon}</span>
                <span className="text-xs">{option.label.split(' ')[1]}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )
    },
    // Lifestyle
    {
      title: 'Lifestyle Goals',
      content: (
        <div className="space-y-4">
          <p className="text-base-content/60 text-center text-sm">
            What matters most to you?
          </p>
          <div className="space-y-2">
            {lifestyleOptions.map((option) => (
              <motion.button
                key={option.value}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleArrayItem('lifestyle', option.value)}
                className={`btn btn-block justify-start ${
                  userData.profile.lifestyle.includes(option.value)
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {userData.profile.lifestyle.includes(option.value) && (
                  <CheckCircleIcon className="w-5 h-5" />
                )}
                {option.label}
              </motion.button>
            ))}
          </div>
        </div>
      )
    },
    // Complete
    {
      title: "You're All Set!",
      content: (
        <div className="text-center space-y-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
            transition={{ type: "spring", duration: 0.8 }}
            className="w-24 h-24 mx-auto bg-success/20 rounded-full flex items-center justify-center"
          >
            <CheckCircleIcon className="w-12 h-12 text-success" />
          </motion.div>
          
          <div>
            <h3 className="text-xl font-bold mb-2">
              Welcome, {userData.name || 'Friend'}!
            </h3>
            <p className="text-base-content/60">
              GeoHelp is ready to help you stay healthy and eco-conscious.
            </p>
          </div>

          <div className="bg-base-200 rounded-xl p-4 text-left space-y-2">
            <p className="text-sm"><strong>📍 Location:</strong> {userData.locationName || 'Set'}</p>
            {userData.profile.allergies.length > 0 && (
              <p className="text-sm"><strong>🤧 Allergies:</strong> {userData.profile.allergies.join(', ')}</p>
            )}
            {userData.profile.commuteStyle && (
              <p className="text-sm"><strong>🚗 Commute:</strong> {userData.profile.commuteStyle}</p>
            )}
          </div>
        </div>
      )
    },
  ];

  const canProceed = () => {
    switch (step) {
      case 1: return userData.name.trim().length > 0;
      case 2: return userData.location !== null;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      {/* Progress bar */}
      <div className="w-full h-1 bg-base-300">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-6 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            <h1 className="text-2xl font-bold text-center mb-6">
              {steps[step].title}
            </h1>
            <div className="flex-1">
              {steps[step].content}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-4 mt-6">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="btn btn-outline flex-1"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Back
            </button>
          )}
          
          <button
            onClick={() => {
              if (step === steps.length - 1) {
                handleComplete();
              } else {
                setStep(s => s + 1);
              }
            }}
            disabled={!canProceed()}
            className="btn btn-primary flex-1"
          >
            {step === steps.length - 1 ? 'Get Started' : 'Continue'}
            {step < steps.length - 1 && <ArrowRightIcon className="w-5 h-5" />}
          </button>
        </div>

        {/* Skip for optional steps */}
        {[3, 4, 5, 6].includes(step) && (
          <button
            onClick={() => setStep(s => s + 1)}
            className="btn btn-ghost btn-sm mt-2"
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}
