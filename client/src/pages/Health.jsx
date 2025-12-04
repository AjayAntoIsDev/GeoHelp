import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { SkeletonList } from '../components/SkeletonCard';
import {
  HeartIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  ArrowPathIcon,
  SunIcon,
  CloudIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';

const categoryIcons = {
  respiratory: <BeakerIcon className="w-5 h-5" />,
  skin: <SunIcon className="w-5 h-5" />,
  general: <HeartIcon className="w-5 h-5" />,
  allergy: <CloudIcon className="w-5 h-5" />,
  default: <SparklesIcon className="w-5 h-5" />
};

const priorityColors = {
  high: 'border-l-error bg-error/5',
  medium: 'border-l-warning bg-warning/5',
  low: 'border-l-info bg-info/5'
};

export default function Health() {
  const { 
    user, 
    environmentData, 
    recommendations, 
    isLoading, 
    fetchRecommendations,
    location,
    fetchEnvironmentData
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!environmentData && location) {
        await fetchEnvironmentData(location.lat, location.lon);
      }
      if (environmentData && !recommendations) {
        await fetchRecommendations(environmentData);
      }
    };
    loadData();
  }, [environmentData, recommendations, location, fetchEnvironmentData, fetchRecommendations]);

  const handleRefresh = async () => {
    setRefreshing(true);
    if (environmentData) {
      await fetchRecommendations(environmentData);
    }
    setRefreshing(false);
  };

  const healthRecommendations = recommendations?.health || [];

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <div className="bg-base-100 px-4 py-6 shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <HeartIcon className="w-7 h-7 text-error" />
              Health Advice
            </h1>
            <p className="text-base-content/60 text-sm mt-1">
              Personalized recommendations for today
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing || isLoading}
            className="btn btn-circle btn-ghost btn-sm"
          >
            <ArrowPathIcon className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* User Health Context */}
      {user?.profile && (
        <div className="px-4 py-3">
          <div className="bg-primary/10 rounded-xl p-3 flex items-start gap-3">
            <ShieldCheckIcon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-primary">Your Health Profile</p>
              <p className="text-base-content/70 mt-1">
                {user.profile.allergies?.length > 0 
                  ? `Allergies: ${user.profile.allergies.join(', ')}`
                  : 'No allergies recorded'}
                {user.profile.healthConditions?.length > 0 && user.profile.healthConditions[0] !== 'None'
                  ? ` • ${user.profile.healthConditions.join(', ')}`
                  : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Conditions Summary */}
      {environmentData && (
        <div className="px-4 pb-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-base-100 rounded-xl p-4 shadow-sm"
          >
            <h3 className="font-medium text-sm text-base-content/70 mb-3">Current Conditions</h3>
            <div className="flex justify-around text-center">
              <div>
                <p className="text-2xl font-bold" style={{ 
                  color: environmentData.air?.aqi <= 50 ? '#10b981' : 
                         environmentData.air?.aqi <= 100 ? '#f59e0b' : '#ef4444' 
                }}>
                  {environmentData.air?.aqi || '--'}
                </p>
                <p className="text-xs text-base-content/60">AQI</p>
              </div>
              <div className="border-l border-base-300 pl-6">
                <p className="text-2xl font-bold text-secondary">
                  {environmentData.uv?.value?.toFixed(1) || '--'}
                </p>
                <p className="text-xs text-base-content/60">UV Index</p>
              </div>
              <div className="border-l border-base-300 pl-6">
                <p className="text-2xl font-bold text-accent">
                  {environmentData.pollen?.overallRisk || '--'}
                </p>
                <p className="text-xs text-base-content/60">Pollen</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Recommendations */}
      <div className="px-4 py-4">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-primary" />
          AI Recommendations
        </h2>

        {isLoading && !recommendations ? (
          <SkeletonList count={4} />
        ) : healthRecommendations.length > 0 ? (
          <motion.div 
            className="space-y-3"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.1 } }
            }}
          >
            {healthRecommendations.map((rec, index) => (
              <motion.div
                key={index}
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 }
                }}
                className={`bg-base-100 rounded-xl p-4 shadow-sm border-l-4 ${
                  priorityColors[rec.priority] || priorityColors.low
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    rec.priority === 'high' ? 'bg-error/10 text-error' :
                    rec.priority === 'medium' ? 'bg-warning/10 text-warning' :
                    'bg-info/10 text-info'
                  }`}>
                    {categoryIcons[rec.category] || categoryIcons.default}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-base-content">
                      {rec.title || rec.recommendation}
                    </h3>
                    {rec.description && (
                      <p className="text-sm text-base-content/70 mt-1">
                        {rec.description}
                      </p>
                    )}
                    {rec.reason && (
                      <p className="text-xs text-base-content/50 mt-2 flex items-center gap-1">
                        <ExclamationTriangleIcon className="w-3 h-3" />
                        {rec.reason}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <HeartIcon className="w-16 h-16 mx-auto text-base-content/20 mb-4" />
            <p className="text-base-content/60">No health recommendations available</p>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary btn-sm mt-4"
            >
              Generate Recommendations
            </button>
          </div>
        )}
      </div>

      {/* General Tips */}
      <div className="px-4 pb-6">
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-4">
          <h3 className="font-medium mb-2">💡 Daily Tip</h3>
          <p className="text-sm text-base-content/70">
            {environmentData?.air?.aqi > 100
              ? "Air quality is moderate today. Consider reducing outdoor activities and keeping windows closed."
              : environmentData?.uv?.value > 6
              ? "UV levels are high! Apply SPF 30+ sunscreen and wear protective clothing if going outside."
              : "Conditions are favorable for outdoor activities today. Enjoy responsibly!"}
          </p>
        </div>
      </div>
    </div>
  );
}
