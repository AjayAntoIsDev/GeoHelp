import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Pages
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Health from './pages/Health';
import EcoActions from './pages/EcoActions';
import Checklist from './pages/Checklist';
import Profile from './pages/Profile';

// Components
import BottomNav from './components/BottomNav';
import LoadingScreen from './components/LoadingScreen';

// Context
import { AppProvider, useApp } from './context/AppContext';

function AppContent() {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const { setUser, setLocation, fetchEnvironmentData } = useApp();

  useEffect(() => {
    // Check if user has completed onboarding
    const userData = localStorage.getItem('geohelp_user');
    if (userData) {
      setIsOnboarded(true);
    }
  }, []);

  const handleOnboardingComplete = async (userData) => {
    localStorage.setItem('geohelp_user', JSON.stringify(userData));
    
    // Update context with user data
    setUser(userData);
    if (userData.location) {
      setLocation(userData.location);
      // Immediately fetch environment data
      await fetchEnvironmentData(userData.location.lat, userData.location.lon);
    }
    
    setIsOnboarded(true);
  };

  return (
    <div className="min-h-screen bg-base-200">
      <AnimatePresence mode="wait">
        {!isOnboarded ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Onboarding onComplete={handleOnboardingComplete} />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pb-20"
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/health" element={<Health />} />
              <Route path="/eco" element={<EcoActions />} />
              <Route path="/checklist" element={<Checklist />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <BottomNav />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading
    setTimeout(() => setIsLoading(false), 1500);
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
