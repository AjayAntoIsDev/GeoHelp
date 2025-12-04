import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { SkeletonList } from '../components/SkeletonCard';
import {
  GlobeAltIcon,
  BoltIcon,
  TruckIcon,
  SunIcon,
  ArrowPathIcon,
  SparklesIcon,
  CheckCircleIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

const categoryIcons = {
  energy: <BoltIcon className="w-5 h-5" />,
  transport: <TruckIcon className="w-5 h-5" />,
  lifestyle: <SunIcon className="w-5 h-5" />,
  default: <GlobeAltIcon className="w-5 h-5" />
};

const impactConfig = {
  high: { icon: '⚡', color: 'bg-success text-success-content' },
  medium: { icon: '~', color: 'bg-warning text-warning-content' },
  low: { icon: '•', color: 'bg-info text-info-content' }
};

export default function EcoActions() {
  const { 
    environmentData, 
    recommendations, 
    isLoading, 
    fetchRecommendations,
    location,
    fetchEnvironmentData
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [completedActions, setCompletedActions] = useState([]);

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

  const toggleCompleted = (index) => {
    setCompletedActions(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index) 
        : [...prev, index]
    );
  };

  const ecoRecommendations = recommendations?.eco || [];
  const completedCount = completedActions.length;
  const totalCount = ecoRecommendations.length;

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <div className="bg-base-100 px-4 py-6 shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <GlobeAltIcon className="w-7 h-7 text-success" />
              Eco Actions
            </h1>
            <p className="text-base-content/60 text-sm mt-1">
              Reduce your environmental impact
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

      {/* Carbon Context */}
      {environmentData?.carbon && (
        <div className="px-4 py-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl p-4 ${
              environmentData.carbon.intensity < 200 
                ? 'bg-success/10' 
                : environmentData.carbon.intensity < 400 
                ? 'bg-warning/10' 
                : 'bg-error/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-base-content/70">Current Grid Carbon</p>
                <p className="text-3xl font-bold mt-1">
                  {environmentData.carbon.intensity}
                  <span className="text-sm font-normal text-base-content/60 ml-1">gCO₂/kWh</span>
                </p>
              </div>
              <div className={`p-3 rounded-full ${
                environmentData.carbon.intensity < 200 
                  ? 'bg-success/20 text-success' 
                  : environmentData.carbon.intensity < 400 
                  ? 'bg-warning/20 text-warning' 
                  : 'bg-error/20 text-error'
              }`}>
                <BoltIcon className="w-8 h-8" />
              </div>
            </div>
            <p className="text-xs text-base-content/60 mt-2">
              {environmentData.carbon.intensity < 200 
                ? '🌱 Great time to use electricity - grid is clean!'
                : environmentData.carbon.intensity < 400
                ? '⚡ Moderate carbon intensity - consider reducing usage'
                : '🔥 High carbon intensity - minimize electricity use'}
            </p>
          </motion.div>
        </div>
      )}

      {/* Progress */}
      {totalCount > 0 && (
        <div className="px-4 py-2">
          <div className="bg-base-100 rounded-xl p-4 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Today's Progress</span>
              <span className="text-sm text-base-content/60">
                {completedCount}/{totalCount} actions
              </span>
            </div>
            <div className="w-full bg-base-300 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(completedCount / totalCount) * 100}%` }}
                transition={{ duration: 0.5 }}
                className="bg-success h-full rounded-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Eco Recommendations */}
      <div className="px-4 py-4">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <LightBulbIcon className="w-5 h-5 text-accent" />
          Suggested Actions
        </h2>

        {isLoading && !recommendations ? (
          <SkeletonList count={4} />
        ) : ecoRecommendations.length > 0 ? (
          <motion.div 
            className="space-y-3"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.1 } }
            }}
          >
            {ecoRecommendations.map((rec, index) => {
              const isCompleted = completedActions.includes(index);
              return (
                <motion.div
                  key={index}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 }
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleCompleted(index)}
                  className={`bg-base-100 rounded-xl p-4 shadow-sm cursor-pointer transition-all ${
                    isCompleted ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg flex-shrink-0 transition-colors ${
                      isCompleted 
                        ? 'bg-success/20 text-success' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {isCompleted 
                        ? <CheckCircleIcon className="w-5 h-5" />
                        : (categoryIcons[rec.category] || categoryIcons.default)
                      }
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`font-medium ${isCompleted ? 'line-through text-base-content/50' : ''}`}>
                          {rec.title || rec.action}
                        </h3>
                        {rec.impact && (
                          <span className={`text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold ${
                            impactConfig[rec.impact]?.color || impactConfig.medium.color
                          }`}>
                            {impactConfig[rec.impact]?.icon || '~'}
                          </span>
                        )}
                      </div>
                      {rec.description && (
                        <p className={`text-sm mt-1 ${
                          isCompleted ? 'text-base-content/40' : 'text-base-content/70'
                        }`}>
                          {rec.description}
                        </p>
                      )}
                      {rec.carbonSaved && (
                        <p className="text-xs text-success mt-2">
                          🌱 Saves ~{rec.carbonSaved}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <GlobeAltIcon className="w-16 h-16 mx-auto text-base-content/20 mb-4" />
            <p className="text-base-content/60">No eco recommendations available</p>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary btn-sm mt-4"
            >
              Generate Recommendations
            </button>
          </div>
        )}
      </div>

      {/* Impact Summary */}
      <div className="px-4 pb-6">
        <div className="bg-gradient-to-r from-success/10 to-primary/10 rounded-xl p-4">
          <h3 className="font-medium mb-3 flex items-center gap-2">
            🌍 Your Impact Today
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-success">{completedCount}</p>
              <p className="text-xs text-base-content/60">Actions</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">
                ~{(completedCount * 0.5).toFixed(1)}
              </p>
              <p className="text-xs text-base-content/60">kg CO₂ saved</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent">
                {Math.round((completedCount / Math.max(totalCount, 1)) * 100)}%
              </p>
              <p className="text-xs text-base-content/60">Complete</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
