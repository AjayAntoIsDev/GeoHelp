import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  UserIcon,
  MapPinIcon,
  HeartIcon,
  TruckIcon,
  SparklesIcon,
  ArrowRightOnRectangleIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  MoonIcon,
  SunIcon
} from '@heroicons/react/24/outline';

// Leaflet icon fix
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

const allergyOptions = ['Pollen', 'Dust', 'Mold', 'Pet Dander', 'Grass', 'Trees', 'Ragweed'];
const healthOptions = ['Asthma', 'COPD', 'Heart Condition', 'Migraines', 'Skin Sensitivity', 'None'];
const commuteOptions = [
  { value: 'walk', label: '🚶 Walking' },
  { value: 'bike', label: '🚴 Cycling' },
  { value: 'car', label: '🚗 Driving' },
  { value: 'public', label: '🚌 Public Transit' },
  { value: 'wfh', label: '🏠 Work from Home' },
];
const lifestyleOptions = [
  { value: 'outdoor', label: 'Outdoor Activities' },
  { value: 'fitness', label: 'Fitness & Exercise' },
  { value: 'eco', label: 'Eco-Conscious Living' },
  { value: 'gardening', label: 'Gardening' },
  { value: 'family', label: 'Family & Kids' },
];

export default function Profile() {
  const { user, updateUser, location, updateLocation, refreshData } = useApp();
  const [editMode, setEditMode] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [tempLocation, setTempLocation] = useState(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const theme = document.documentElement.getAttribute('data-theme');
    setIsDark(theme === 'geohelpDark');
  }, []);

  const toggleTheme = () => {
    const newTheme = isDark ? 'geohelp' : 'geohelpDark';
    document.documentElement.setAttribute('data-theme', newTheme);
    setIsDark(!isDark);
    localStorage.setItem('theme', newTheme);
  };

  const handleEditName = () => {
    setEditMode('name');
    setEditValue(user?.name || '');
  };

  const handleSaveName = () => {
    updateUser({ name: editValue });
    setEditMode(null);
  };

  const handleEditLocation = () => {
    setEditMode('location');
    setTempLocation(location);
  };

  const handleSaveLocation = async () => {
    if (tempLocation) {
      // Reverse geocode
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${tempLocation.lat}&lon=${tempLocation.lon}&format=json`
        );
        const data = await response.json();
        const locationName = data.address?.city || data.address?.town || data.display_name?.split(',')[0] || 'Selected Location';
        updateLocation(tempLocation);
        updateUser({ locationName });
      } catch (e) {
        console.error('Geocoding error:', e);
        updateLocation(tempLocation);
      }
    }
    setEditMode(null);
    refreshData();
  };

  const toggleArrayItem = (field, item) => {
    const current = user?.profile?.[field] || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    updateUser({ 
      profile: { ...user?.profile, [field]: updated }
    });
  };

  const setCommuteStyle = (value) => {
    updateUser({
      profile: { ...user?.profile, commuteStyle: value }
    });
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to reset your profile?')) {
      localStorage.removeItem('geohelp_user');
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-secondary text-white p-6 pb-16 rounded-b-3xl">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <UserIcon className="w-7 h-7" />
          Profile
        </h1>
        <p className="text-white/70 text-sm mt-1">
          Manage your settings
        </p>
      </div>

      {/* Profile Card */}
      <div className="px-4 -mt-10 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-base-100 rounded-2xl p-6 shadow-lg"
        >
          {/* Avatar and Name */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {(user?.name || 'U')[0].toUpperCase()}
            </div>
            <div className="flex-1">
              {editMode === 'name' ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="input input-bordered input-sm flex-1"
                    autoFocus
                  />
                  <button onClick={handleSaveName} className="btn btn-sm btn-success">
                    <CheckIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditMode(null)} className="btn btn-sm btn-ghost">
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">{user?.name || 'User'}</h2>
                  <button onClick={handleEditName} className="btn btn-ghost btn-xs">
                    <PencilIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
              <p className="text-base-content/60 text-sm">GeoHelp Member</p>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl mb-4">
            <div className="flex items-center gap-3">
              {isDark ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
              <span className="text-sm font-medium">Dark Mode</span>
            </div>
            <input 
              type="checkbox" 
              className="toggle toggle-primary" 
              checked={isDark}
              onChange={toggleTheme}
            />
          </div>
        </motion.div>

        {/* Location Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-base-100 rounded-2xl p-4 shadow-sm mt-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <MapPinIcon className="w-5 h-5 text-primary" />
              Location
            </h3>
            {editMode !== 'location' && (
              <button onClick={handleEditLocation} className="btn btn-ghost btn-xs">
                <PencilIcon className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>

          {editMode === 'location' ? (
            <div className="space-y-3">
              <div className="h-48 rounded-xl overflow-hidden">
                <MapContainer
                  center={tempLocation ? [tempLocation.lat, tempLocation.lon] : [40.7128, -74.006]}
                  zoom={13}
                  className="h-full w-full"
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker 
                    position={tempLocation} 
                    setPosition={setTempLocation} 
                  />
                </MapContainer>
              </div>
              <div className="flex gap-2">
                <button onClick={handleSaveLocation} className="btn btn-primary btn-sm flex-1">
                  Save Location
                </button>
                <button onClick={() => setEditMode(null)} className="btn btn-ghost btn-sm">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-base-200 rounded-xl p-3">
              <p className="text-sm">{user?.locationName || 'Not set'}</p>
              {location && (
                <p className="text-xs text-base-content/50 mt-1">
                  {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
                </p>
              )}
            </div>
          )}
        </motion.div>

        {/* Health Profile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-base-100 rounded-2xl p-4 shadow-sm mt-4"
        >
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <HeartIcon className="w-5 h-5 text-error" />
            Health Profile
          </h3>

          <div className="space-y-4">
            {/* Allergies */}
            <div>
              <p className="text-sm text-base-content/70 mb-2">Allergies</p>
              <div className="flex flex-wrap gap-2">
                {allergyOptions.map((allergy) => (
                  <button
                    key={allergy}
                    onClick={() => toggleArrayItem('allergies', allergy)}
                    className={`btn btn-xs ${
                      user?.profile?.allergies?.includes(allergy)
                        ? 'btn-primary'
                        : 'btn-outline'
                    }`}
                  >
                    {allergy}
                  </button>
                ))}
              </div>
            </div>

            {/* Health Conditions */}
            <div>
              <p className="text-sm text-base-content/70 mb-2">Health Conditions</p>
              <div className="flex flex-wrap gap-2">
                {healthOptions.map((condition) => (
                  <button
                    key={condition}
                    onClick={() => toggleArrayItem('healthConditions', condition)}
                    className={`btn btn-xs ${
                      user?.profile?.healthConditions?.includes(condition)
                        ? 'btn-primary'
                        : 'btn-outline'
                    }`}
                  >
                    {condition}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Commute Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-base-100 rounded-2xl p-4 shadow-sm mt-4"
        >
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <TruckIcon className="w-5 h-5 text-secondary" />
            Commute Style
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {commuteOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setCommuteStyle(option.value)}
                className={`btn btn-sm justify-start ${
                  user?.profile?.commuteStyle === option.value
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Lifestyle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-base-100 rounded-2xl p-4 shadow-sm mt-4"
        >
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <SparklesIcon className="w-5 h-5 text-accent" />
            Lifestyle Goals
          </h3>
          <div className="space-y-2">
            {lifestyleOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => toggleArrayItem('lifestyle', option.value)}
                className={`btn btn-sm btn-block justify-start ${
                  user?.profile?.lifestyle?.includes(option.value)
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Logout */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          onClick={handleLogout}
          className="btn btn-outline btn-error btn-block mt-6"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          Reset Profile
        </motion.button>

        {/* App Info */}
        <div className="text-center mt-6 text-base-content/40 text-xs">
          <p>GeoHelp v1.0.0</p>
          <p className="mt-1">Environmental Intelligence Assistant</p>
        </div>
      </div>
    </div>
  );
}
