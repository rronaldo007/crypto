import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../services/authService.jsx';

// Auth states
const AuthActionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_INITIALIZED: 'SET_INITIALIZED',
};

const initialState = {
  user: null,
  loading: true,
  error: null,
  initialized: false,
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AuthActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case AuthActionTypes.SET_USER:
      return { 
        ...state, 
        user: action.payload, 
        loading: false,
        error: null 
      };
    
    case AuthActionTypes.SET_ERROR:
      return { 
        ...state, 
        error: action.payload, 
        loading: false 
      };
    
    case AuthActionTypes.CLEAR_ERROR:
      return { ...state, error: null };
    
    case AuthActionTypes.SET_INITIALIZED:
      return { 
        ...state, 
        initialized: true, 
        loading: false 
      };
    
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext(null);

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const currentUser = authService.getUser();
        const isAuthenticated = authService.isAuthenticated();

        if (isAuthenticated && !authService.isTokenExpired()) {
          dispatch({ type: AuthActionTypes.SET_USER, payload: currentUser });
          
          // Try to refresh profile data
          const profileResult = await authService.getProfile();
          if (profileResult.success) {
            dispatch({ type: AuthActionTypes.SET_USER, payload: profileResult.user });
          }
        } else if (isAuthenticated && authService.isTokenExpired()) {
          // Try to refresh the token
          const refreshResult = await authService.refreshToken();
          if (refreshResult.success) {
            dispatch({ type: AuthActionTypes.SET_USER, payload: refreshResult.user });
          } else {
            dispatch({ type: AuthActionTypes.SET_USER, payload: null });
          }
        } else {
          dispatch({ type: AuthActionTypes.SET_USER, payload: null });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        dispatch({ type: AuthActionTypes.SET_ERROR, payload: error.message });
      } finally {
        dispatch({ type: AuthActionTypes.SET_INITIALIZED, payload: true });
      }
    };

    initializeAuth();

    // Subscribe to auth changes
    const unsubscribe = authService.subscribe((user) => {
      dispatch({ type: AuthActionTypes.SET_USER, payload: user });
    });

    // Start session monitoring
    const stopMonitoring = authService.startSessionMonitoring();

    return () => {
      unsubscribe();
      stopMonitoring();
    };
  }, []);

  // Auth actions
  const login = async (email, password) => {
    dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
    dispatch({ type: AuthActionTypes.CLEAR_ERROR });

    try {
      const result = await authService.login(email, password);
      
      if (result.success) {
        dispatch({ type: AuthActionTypes.SET_USER, payload: result.user });
        return { success: true, user: result.user };
      } else {
        dispatch({ type: AuthActionTypes.SET_ERROR, payload: result.error });
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed';
      dispatch({ type: AuthActionTypes.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const register = async (email, password, fullName) => {
    dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
    dispatch({ type: AuthActionTypes.CLEAR_ERROR });

    try {
      const result = await authService.register(email, password, fullName);
      
      if (result.success) {
        dispatch({ type: AuthActionTypes.SET_USER, payload: result.user });
        return { success: true, user: result.user };
      } else {
        dispatch({ type: AuthActionTypes.SET_ERROR, payload: result.error });
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.message || 'Registration failed';
      dispatch({ type: AuthActionTypes.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });

    try {
      await authService.logout();
      dispatch({ type: AuthActionTypes.SET_USER, payload: null });
      return { success: true };
    } catch (error) {
      console.warn('Logout error:', error);
      // Force logout on client side even if server call fails
      dispatch({ type: AuthActionTypes.SET_USER, payload: null });
      return { success: true };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const result = await authService.updateProfile(profileData);
      if (result.success) {
        dispatch({ type: AuthActionTypes.SET_USER, payload: result.user });
      }
      return result;
    } catch (error) {
      const errorMessage = error.message || 'Profile update failed';
      dispatch({ type: AuthActionTypes.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const refreshProfile = async () => {
    try {
      const result = await authService.getProfile();
      if (result.success) {
        dispatch({ type: AuthActionTypes.SET_USER, payload: result.user });
      }
      return result;
    } catch (error) {
      console.error('Profile refresh error:', error);
      return { success: false, error: error.message };
    }
  };

  const clearError = () => {
    dispatch({ type: AuthActionTypes.CLEAR_ERROR });
  };

  // Utility functions
  const getUserInitials = () => {
    return authService.getUserInitials();
  };

  const getSubscriptionTier = () => {
    return authService.getSubscriptionTier();
  };

  const hasFeatureAccess = (feature) => {
    return authService.hasFeatureAccess(feature);
  };

  const getTokenExpiryTime = () => {
    return authService.getTokenExpiryTime();
  };

  const isTokenExpiring = () => {
    const expiryTime = getTokenExpiryTime();
    return expiryTime <= 10 && expiryTime > 0;
  };

  // Context value
  const contextValue = {
    // State
    user: state.user,
    loading: state.loading,
    error: state.error,
    initialized: state.initialized,
    isAuthenticated: !!state.user,

    // Actions
    login,
    register,
    logout,
    updateProfile,
    refreshProfile,
    clearError,

    // Utilities
    getUserInitials,
    getSubscriptionTier,
    hasFeatureAccess,
    getTokenExpiryTime,
    isTokenExpiring,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  
  return context;
};

// Higher-order component for protected routes
export const withAuth = (Component) => {
  return function AuthenticatedComponent(props) {
    const { isAuthenticated, loading, initialized } = useAuthContext();
    
    if (!initialized || loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement...</p>
          </div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      return <div>Accès non autorisé</div>;
    }
    
    return <Component {...props} />;
  };
};

export default AuthContext;