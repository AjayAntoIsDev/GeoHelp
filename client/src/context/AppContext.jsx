import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

// API base URL - empty string uses relative paths (same domain), or set VITE_API_URL for different domain
const API_URL = import.meta.env.VITE_API_URL || '';

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [location, setLocation] = useState(null);
  const [environmentData, setEnvironmentData] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [checklist, setChecklist] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load user data from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('geohelp_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      if (userData.location) {
        setLocation(userData.location);
      }
    }
  }, []);

  // Fetch environment data
  const fetchEnvironmentData = useCallback(async (lat, lon) => {
    if (!lat || !lon) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/api/environment?lat=${lat}&lon=${lon}`);
      if (!response.ok) throw new Error('Failed to fetch environment data');
      const data = await response.json();
      setEnvironmentData(data);
      return data;
    } catch (err) {
      setError(err.message);
      console.error('Error fetching environment data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch AI recommendations
  const fetchRecommendations = useCallback(async (envData = environmentData) => {
    if (!envData) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/api/llm/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          environment: envData,
          user_profile: user?.profile || {
            allergies: [],
            healthConditions: [],
            commuteStyle: 'walking',
            lifestyleGoals: ['health']
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      const data = await response.json();
      
      // The API returns health_recommendations, environment_actions, etc. directly
      setRecommendations({
        health: data.health_recommendations || [],
        eco: data.environment_actions || [],
        checklist: data.daily_checklist || [],
        riskLevels: data.risk_levels || {},
        summary: data.summary || ''
      });
      
      // Also update checklist from recommendations
      if (data.daily_checklist) {
        setChecklist(data.daily_checklist.map((item, idx) => ({
          id: item.id || idx + 1,
          text: item.task,
          category: item.category,
          completed: item.completed || false
        })));
      }
      
      return data;
    } catch (err) {
      setError(err.message);
      console.error('Error fetching recommendations:', err);
    } finally {
      setIsLoading(false);
    }
  }, [environmentData, user]);

  // Update user
  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('geohelp_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Update location
  const updateLocation = useCallback((newLocation) => {
    setLocation(newLocation);
    updateUser({ location: newLocation });
  }, [updateUser]);

  // Toggle checklist item
  const toggleChecklistItem = useCallback((id) => {
    setChecklist(prev => prev.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  }, []);

  // Refresh all data
  const refreshData = useCallback(async () => {
    if (location) {
      const envData = await fetchEnvironmentData(location.lat, location.lon);
      if (envData) {
        await fetchRecommendations(envData);
      }
    }
  }, [location, fetchEnvironmentData, fetchRecommendations]);

  // Auto-refresh environment data when location changes
  useEffect(() => {
    if (location) {
      fetchEnvironmentData(location.lat, location.lon);
    }
  }, [location, fetchEnvironmentData]);

  const value = {
    user,
    setUser,
    updateUser,
    location,
    setLocation,
    updateLocation,
    environmentData,
    setEnvironmentData,
    recommendations,
    setRecommendations,
    checklist,
    setChecklist,
    toggleChecklistItem,
    isLoading,
    error,
    fetchEnvironmentData,
    fetchRecommendations,
    refreshData
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
