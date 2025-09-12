import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService.jsx';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Initialize auth state
    const initAuth = () => {
      const currentUser = authService.getUser();
      const isAuthenticated = authService.isAuthenticated();

      if (isAuthenticated && !authService.isTokenExpired()) {
        setUser(currentUser);
      } else if (isAuthenticated) {
        // Token expired, try to refresh
        authService.refreshToken().then(result => {
          if (result.success) {
            setUser(result.user);
          } else {
            setUser(null);
          }
        });
      }
      
      setLoading(false);
      setInitialized(true);
    };

    initAuth();

    // Subscribe to auth changes
    const unsubscribe = authService.subscribe(setUser);

    // Start session monitoring
    const stopMonitoring = authService.startSessionMonitoring();

    return () => {
      unsubscribe();
      stopMonitoring();
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    const result = await authService.login(email, password);
    setLoading(false);
    return result;
  }, []);

  const register = useCallback(async (email, password, fullName) => {
    setLoading(true);
    const result = await authService.register(email, password, fullName);
    setLoading(false);
    return result;
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    const result = await authService.logout();
    setLoading(false);
    return result;
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    return await authService.updateProfile(profileData);
  }, []);

  const refreshProfile = useCallback(async () => {
    return await authService.getProfile();
  }, []);

  return {
    user,
    loading,
    initialized,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    refreshProfile,
    getUserInitials: () => authService.getUserInitials(),
    getSubscriptionTier: () => authService.getSubscriptionTier(),
    hasFeatureAccess: (feature) => authService.hasFeatureAccess(feature),
    getTokenExpiryTime: () => authService.getTokenExpiryTime(),
  };
};

export const useLogin = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const result = await authService.login(email, password);
      if (!result.success) {
        setError(result.error);
      }
      return result;
    } catch (err) {
      const errorMsg = err.message || 'Login failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  return { login, loading, error, setError };
};

export const useRegister = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const register = useCallback(async (email, password, fullName) => {
    setLoading(true);
    setError(null);

    try {
      const result = await authService.register(email, password, fullName);
      if (!result.success) {
        setError(result.error);
      }
      return result;
    } catch (err) {
      const errorMsg = err.message || 'Registration failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  return { register, loading, error, setError };
};

export const useTokenExpiry = () => {
  const [expiryTime, setExpiryTime] = useState(0);
  const [isExpiringSoon, setIsExpiringSoon] = useState(false);

  useEffect(() => {
    const updateExpiryTime = () => {
      const minutes = authService.getTokenExpiryTime();
      setExpiryTime(minutes);
      setIsExpiringSoon(minutes <= 10 && minutes > 0);
    };

    updateExpiryTime();
    const interval = setInterval(updateExpiryTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const formatTime = useCallback((minutes) => {
    if (minutes <= 0) return '0m';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }, []);

  return {
    expiryTime,
    isExpiringSoon,
    formattedTime: formatTime(expiryTime),
  };
};

export const usePasswordValidation = () => {
  const validatePassword = useCallback((password) => {
    return authService.validatePassword(password);
  }, []);

  const validateEmail = useCallback((email) => {
    return authService.validateEmail(email);
  }, []);

  return { validatePassword, validateEmail };
};

export default useAuth;