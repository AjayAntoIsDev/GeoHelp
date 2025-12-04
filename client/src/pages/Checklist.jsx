import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import ProgressRing from '../components/ProgressRing';
import { SkeletonList } from '../components/SkeletonCard';
import {
  ClipboardDocumentCheckIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  SparklesIcon,
  TrophyIcon,
  FireIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckSolid } from '@heroicons/react/24/solid';

export default function Checklist() {
  const { 
    checklist, 
    setChecklist,
    toggleChecklistItem,
    recommendations,
    isLoading,
    fetchRecommendations,
    environmentData,
    location,
    fetchEnvironmentData
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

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

  // Update checklist from recommendations
  useEffect(() => {
    if (recommendations?.checklist && checklist.length === 0) {
      setChecklist(recommendations.checklist.map((item, idx) => ({
        id: idx + 1,
        text: typeof item === 'string' ? item : item.text || item.task,
        completed: false
      })));
    }
  }, [recommendations, checklist.length, setChecklist]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setChecklist([]);
    if (environmentData) {
      await fetchRecommendations(environmentData);
    }
    setRefreshing(false);
  };

  const handleToggle = (id) => {
    toggleChecklistItem(id);
    
    // Check if all completed
    const newChecklist = checklist.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    const allComplete = newChecklist.every(item => item.completed);
    if (allComplete && newChecklist.length > 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  };

  const completedCount = checklist.filter(item => item.completed).length;
  const totalCount = checklist.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen bg-base-200">
      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="bg-success text-success-content rounded-2xl p-8 shadow-xl"
            >
              <TrophyIcon className="w-16 h-16 mx-auto mb-4" />
              <p className="text-xl font-bold">All Done! 🎉</p>
              <p className="text-sm opacity-80">Great job today!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-base-100 px-4 py-6 shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardDocumentCheckIcon className="w-7 h-7 text-primary" />
              Daily Checklist
            </h1>
            <p className="text-base-content/60 text-sm mt-1">
              Your personalized action items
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

      {/* Progress Section */}
      <div className="px-4 py-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-base-100 rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-base-content/60">Today's Progress</p>
              <p className="text-3xl font-bold mt-1">
                {completedCount}/{totalCount}
              </p>
              <p className="text-sm text-base-content/50 mt-1">tasks completed</p>
              
              {/* Streak indicator */}
              <div className="flex items-center gap-2 mt-3 text-accent">
                <FireIcon className="w-5 h-5" />
                <span className="text-sm font-medium">3 day streak!</span>
              </div>
            </div>
            
            <ProgressRing 
              progress={progress} 
              size={100} 
              strokeWidth={10}
              color={progress === 100 ? 'success' : 'primary'}
            />
          </div>
        </motion.div>
      </div>

      {/* Checklist Items */}
      <div className="px-4 pb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-accent" />
          Today's Tasks
        </h2>

        {isLoading && checklist.length === 0 ? (
          <SkeletonList count={5} />
        ) : checklist.length > 0 ? (
          <motion.div 
            className="space-y-2"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.05 } }
            }}
          >
            {checklist.map((item, index) => (
              <motion.div
                key={item.id}
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 }
                }}
                layout
                whileTap={{ scale: 0.98 }}
                onClick={() => handleToggle(item.id)}
                className={`bg-base-100 rounded-xl p-4 shadow-sm cursor-pointer transition-all flex items-center gap-3 ${
                  item.completed ? 'opacity-60' : ''
                }`}
              >
                <motion.div
                  animate={{ scale: item.completed ? [1, 1.2, 1] : 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    item.completed 
                      ? 'bg-success border-success text-success-content' 
                      : 'border-base-content/30'
                  }`}
                >
                  {item.completed && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <CheckSolid className="w-4 h-4" />
                    </motion.div>
                  )}
                </motion.div>
                
                <p className={`flex-1 transition-all ${
                  item.completed 
                    ? 'line-through text-base-content/50' 
                    : 'text-base-content'
                }`}>
                  {item.text}
                </p>
                
                {index < 3 && !item.completed && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-content text-xs font-bold flex items-center justify-center">!</span>
                )}
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <ClipboardDocumentCheckIcon className="w-16 h-16 mx-auto text-base-content/20 mb-4" />
            <p className="text-base-content/60">No tasks for today</p>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary btn-sm mt-4"
            >
              Generate Tasks
            </button>
          </div>
        )}
      </div>

      {/* Motivational Footer */}
      {checklist.length > 0 && (
        <div className="px-4 pb-6">
          <div className={`rounded-xl p-4 text-center ${
            progress === 100 
              ? 'bg-success/10 text-success' 
              : progress >= 50 
              ? 'bg-primary/10 text-primary'
              : 'bg-base-300 text-base-content/60'
          }`}>
            <p className="text-sm font-medium">
              {progress === 100 
                ? "🎉 Amazing! You've completed all tasks!"
                : progress >= 75 
                ? "🔥 Almost there! Keep going!"
                : progress >= 50 
                ? "👍 Halfway done! You got this!"
                : progress > 0
                ? "💪 Great start! Keep it up!"
                : "✨ Start checking off your tasks!"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
