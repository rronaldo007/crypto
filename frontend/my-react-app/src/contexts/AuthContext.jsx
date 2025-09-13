import React, { createContext, useState, useEffect } from 'react';

// Mock API
const mockApi = {
  auth: {
    isAuthenticated: () => localStorage.getItem('gasTracker_auth') === 'true',
    getCurrentUser: () => ({ 
      name: 'Alexandra Chen', 
      email: 'alex@gastrack.pro',
      avatar: 'AC',
      plan: 'Pro',
      joinDate: '2023-06-15',
      userId: 'usr_2847392847',
      subscription: {
        plan: 'Professional',
        status: 'active',
        renewalDate: '2024-12-15',
        features: ['Real-time alerts', 'Advanced analytics', 'API access', 'Priority support']
      },
      preferences: {
        currency: 'USD',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: true,
          sms: false
        },
        theme: 'light',
        defaultChain: 'ethereum'
      },
      apiUsage: {
        requestsToday: 2847,
        requestsThisMonth: 89234,
        limit: 100000,
        lastRequest: new Date().toISOString()
      }
    }),
    login: (email, password) => {
      localStorage.setItem('gasTracker_auth', 'true');
      return Promise.resolve({ 
        user: { 
          name: 'Alexandra Chen', 
          email,
          avatar: 'AC',
          plan: 'Pro',
          joinDate: '2023-06-15'
        } 
      });
    },
    logout: () => {
      localStorage.removeItem('gasTracker_auth');
      localStorage.removeItem('gasTracker_settings');
    }
  }
};

export const AppContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = mockApi.auth.getCurrentUser();
    const isLoggedIn = mockApi.auth.isAuthenticated();
    setUser(currentUser);
    setIsAuthenticated(isLoggedIn);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await mockApi.auth.login(email, password);
      setUser(response.user);
      setIsAuthenticated(true);
      return response;
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    }
  };

  const logout = () => {
    mockApi.auth.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    updateUser
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};