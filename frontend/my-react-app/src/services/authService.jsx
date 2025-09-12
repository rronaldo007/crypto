import { api } from '../lib/api.jsx';

// Token management
const TOKEN_KEY = 'gas_tracker_token';
const USER_KEY = 'gas_tracker_user';
const REFRESH_KEY = 'gas_tracker_refresh';

class AuthService {
  constructor() {
    this.listeners = new Set();
  }

  // Event system for auth state changes
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify(user) {
    this.listeners.forEach(callback => callback(user));
  }

  // Token utilities
  setTokens(accessToken, refreshToken = null, user = null) {
    localStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  getRefreshToken() {
    return localStorage.getItem(REFRESH_KEY);
  }

  getUser() {
    const userData = localStorage.getItem(USER_KEY);
    try {
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  }

  clearTokens() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getToken();
  }

  // Decode JWT token (simple version)
  decodeToken(token) {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch {
      return null;
    }
  }

  // Check if token is expired
  isTokenExpired(token = null) {
    const tokenToCheck = token || this.getToken();
    if (!tokenToCheck) return true;

    const decoded = this.decodeToken(tokenToCheck);
    if (!decoded || !decoded.exp) return true;

    return Date.now() >= decoded.exp * 1000;
  }

  // Get token expiration time in minutes
  getTokenExpiryTime() {
    const token = this.getToken();
    if (!token) return 0;

    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) return 0;

    const expiryTime = decoded.exp * 1000;
    const now = Date.now();
    return Math.max(0, Math.floor((expiryTime - now) / 1000 / 60));
  }

  // Authentication methods
  async login(email, password) {
    try {
      const response = await api.login(email, password);
      
      const { access_token, refresh_token, user } = response;
      this.setTokens(access_token, refresh_token, user);
      this.notify(user);
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async register(email, password, fullName) {
    try {
      const response = await api.register(email, password, fullName);
      
      const { access_token, refresh_token, user } = response;
      this.setTokens(access_token, refresh_token, user);
      this.notify(user);
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async logout() {
    try {
      await api.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      this.clearTokens();
      this.notify(null);
      return { success: true };
    }
  }

  async refreshToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.logout();
      return { success: false, error: 'No refresh token' };
    }

    try {
      const response = await api.refreshToken();
      const { access_token, user } = response;
      
      this.setTokens(access_token, refreshToken, user);
      this.notify(user);
      
      return { success: true, user };
    } catch (error) {
      this.logout();
      return { success: false, error: error.message };
    }
  }

  // Profile management
  async updateProfile(profileData) {
    try {
      const response = await api.updateProfile(profileData);
      const updatedUser = { ...this.getUser(), ...response };
      
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      this.notify(updatedUser);
      
      return { success: true, user: updatedUser };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getProfile() {
    try {
      const user = await api.getProfile();
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      this.notify(user);
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Password validation
  validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasNonalphas = /\W/.test(password);

    const score = [
      password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasNonalphas
    ].filter(Boolean).length;

    const strength = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'][score - 1] || 'Très faible';
    const isValid = score >= 3 && password.length >= minLength;

    return { score, strength, isValid, requirements: {
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasNonalphas
    }};
  }

  // Email validation
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Session management
  startSessionMonitoring() {
    // Check token expiry every minute
    const checkInterval = setInterval(() => {
      const token = this.getToken();
      if (!token) {
        clearInterval(checkInterval);
        return;
      }

      const minutesLeft = this.getTokenExpiryTime();
      
      // Auto-refresh when 5 minutes left
      if (minutesLeft <= 5 && minutesLeft > 0) {
        this.refreshToken();
      }
      
      // Force logout when expired
      if (minutesLeft <= 0) {
        this.logout();
        clearInterval(checkInterval);
      }
    }, 60000); // Check every minute

    return () => clearInterval(checkInterval);
  }

  // Utility methods
  getUserInitials() {
    const user = this.getUser();
    if (!user || !user.full_name) return 'U';
    
    return user.full_name
      .split(' ')
      .map(name => name.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  getSubscriptionTier() {
    const user = this.getUser();
    return user?.subscription_tier || 'free';
  }

  hasFeatureAccess(feature) {
    const tier = this.getSubscriptionTier();
    const permissions = {
      free: ['basic_gas_data', 'simple_alerts'],
      premium: ['basic_gas_data', 'simple_alerts', 'advanced_analytics', 'custom_alerts'],
      enterprise: ['basic_gas_data', 'simple_alerts', 'advanced_analytics', 'custom_alerts', 'api_access', 'priority_support']
    };
    
    return permissions[tier]?.includes(feature) || false;
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;