import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import DataCard, { StatusBadge } from '../components/DataCard';
import AlertBanner from '../components/AlertBanner';
import SkeletonCard from '../components/SkeletonCard';
import { 
  CloudIcon, 
  SunIcon,
  BeakerIcon,
  BoltIcon,
  TruckIcon,
  ArrowPathIcon,
  MapPinIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { user, location, environmentData, isLoading, fetchEnvironmentData, fetchRecommendations } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  useEffect(() => {
    if (location && !environmentData) {
      fetchEnvironmentData(location.lat, location.lon);
    }
  }, [location, environmentData, fetchEnvironmentData]);

  const handleRefresh = async () => {
    if (location) {
      setRefreshing(true);
      const data = await fetchEnvironmentData(location.lat, location.lon);
      if (data) {
        await fetchRecommendations(data);
      }
      setRefreshing(false);
    }
  };

  const handleDismissAlert = (index) => {
    setDismissedAlerts(prev => [...prev, index]);
  };

  const getAQIColor = (aqi) => {
    if (aqi <= 50) return 'success';
    if (aqi <= 100) return 'warning';
    if (aqi <= 150) return 'accent';
    return 'error';
  };

  const getPollenLevel = (level) => {
    if (!level || typeof level !== 'string') return 'info';
    const levels = { low: 'success', moderate: 'warning', medium: 'warning', high: 'error', very_high: 'error', 'very high': 'error' };
    return levels[level.toLowerCase()] || 'info';
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const activeAlerts = environmentData?.alerts?.filter((_, i) => !dismissedAlerts.includes(i)) || [];

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-secondary text-white p-6 pb-12 rounded-b-3xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white/80 text-sm"
            >
              {greeting()}
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-2xl font-bold"
            >
              {user?.name || 'Friend'}
            </motion.h1>
          </div>
          
          <motion.button
            whileTap={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-circle btn-ghost btn-sm"
          >
            <ArrowPathIcon className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </motion.button>
        </div>

        {/* Location */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 text-white/80 text-sm"
        >
          <MapPinIcon className="w-4 h-4" />
          <span>{user?.locationName || 'Location set'}</span>
        </motion.div>

        {/* Weather highlight */}
        {environmentData?.weather && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 flex items-center gap-4"
          >
            <div className="text-5xl font-light">
              {Math.round(environmentData.weather.temperature)}°
            </div>
            <div>
              <p className="font-medium capitalize">
                {environmentData.weather.description}
              </p>
              <p className="text-sm text-white/70">
                Feels like {Math.round(environmentData.weather.feelsLike)}°
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Main content */}
      <div className="px-4 -mt-6 pb-4 space-y-4">
        {/* Alerts */}
        {activeAlerts.length > 0 && (
          <AlertBanner alerts={activeAlerts} onDismiss={handleDismissAlert} />
        )}

        {/* Data Cards Grid */}
        {isLoading && !environmentData ? (
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {/* Air Quality */}
            <DataCard
              icon={<BeakerIcon className="w-5 h-5" />}
              title="Air Quality"
              value={environmentData?.air?.aqi || '--'}
              subtitle={environmentData?.air?.aqiLabel || 'Loading...'}
              color={getAQIColor(environmentData?.air?.aqi)}
            >
              {environmentData?.air?.aqi && (
                <div className="mt-3">
                </div>
              )}
            </DataCard>

            {/* UV Index */}
            <DataCard
              icon={<SunIcon className="w-5 h-5" />}
              title="UV Index"
              value={environmentData?.uv?.value?.toFixed(1) || '--'}
              subtitle={environmentData?.uv?.risk || 'Loading...'}
              color={
                environmentData?.uv?.value <= 2 ? 'success' :
                environmentData?.uv?.value <= 5 ? 'warning' :
                environmentData?.uv?.value <= 7 ? 'accent' : 'error'
              }
            />

            {/* Pollen */}
            <DataCard
              icon={<CloudIcon className="w-5 h-5" />}
              title="Pollen"
              value={environmentData?.pollen?.overallRisk || '--'}
              subtitle={environmentData?.pollen?.count ? `Tree: ${environmentData.pollen.count.tree}, Grass: ${environmentData.pollen.count.grass}` : 'Loading...'}
              color={getPollenLevel(environmentData?.pollen?.overallRisk)}
            />

            {/* Carbon Intensity */}
            <DataCard
              icon={<BoltIcon className="w-5 h-5" />}
              title="Carbon"
              value={environmentData?.carbon?.intensity || '--'}
              subtitle={`gCO₂/kWh`}
              color={
                environmentData?.carbon?.intensity < 200 ? 'success' :
                environmentData?.carbon?.intensity < 400 ? 'warning' : 'error'
              }
            />

            {/* Traffic */}
            <DataCard
              icon={<TruckIcon className="w-5 h-5" />}
              title="Traffic"
              value={environmentData?.traffic?.congestionLevel || '--'}
              subtitle={`${environmentData?.traffic?.currentSpeed || '--'} km/h`}
              color={
                environmentData?.traffic?.congestionLevel === 'Free Flow' || environmentData?.traffic?.congestionLevel === 'Light' ? 'success' :
                environmentData?.traffic?.congestionLevel === 'Moderate' ? 'warning' : 'error'
              }
            />

            {/* Weather Details */}
            <DataCard
              icon={<CloudIcon className="w-5 h-5" />}
              title="Humidity"
              value={`${environmentData?.weather?.humidity || '--'}%`}
              subtitle={`Wind: ${environmentData?.weather?.windSpeed?.toFixed(1) || '--'} m/s`}
              color="info"
            />
          </div>
        )}

        {/* Detailed Weather Card */}
        {environmentData?.weather && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-base-100 rounded-2xl p-4 shadow-sm"
          >
            <h3 className="font-semibold mb-3">Weather Details</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {environmentData.weather.pressure || '--'}
                </p>
                <p className="text-xs text-base-content/60">Pressure (hPa)</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-secondary">
                  {environmentData.weather.clouds ?? '--'}%
                </p>
                <p className="text-xs text-base-content/60">Cloud Cover</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">
                  {environmentData.weather.visibility ? (environmentData.weather.visibility / 1000).toFixed(1) : '--'}
                </p>
                <p className="text-xs text-base-content/60">Visibility (km)</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Power Breakdown */}
        {environmentData?.carbon?.breakdown && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-base-100 rounded-2xl p-4 shadow-sm"
          >
            <h3 className="font-semibold mb-3">Power Sources</h3>
            <div className="space-y-2">
              {Object.entries(environmentData.carbon.breakdown)
                .filter(([_, value]) => value > 0)
                .sort(([_, a], [__, b]) => b - a)
                .slice(0, 5)
                .map(([source, percentage]) => (
                  <div key={source} className="flex items-center gap-3">
                    <span className="text-xs w-20 capitalize text-base-content/70">
                      {source}
                    </span>
                    <div className="flex-1 bg-base-300 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className={`h-full rounded-full ${
                          ['wind', 'solar', 'hydro', 'nuclear'].includes(source)
                            ? 'bg-success'
                            : 'bg-warning'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-medium w-10 text-right">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {/* Last Updated */}
        <p className="text-center text-xs text-base-content/40 pt-2">
          Last updated: {environmentData?.timestamp 
            ? new Date(environmentData.timestamp).toLocaleTimeString() 
            : 'Never'}
        </p>
      </div>
    </div>
  );
}
