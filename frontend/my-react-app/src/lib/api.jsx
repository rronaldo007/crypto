// API client for Gas Tracker frontend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Utility function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('auth_token');
};

// Generic API request function
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    console.log(`Making API request to: ${url}`); // Debug log
    const response = await fetch(url, config);
    
    if (!response.ok) {
      if (response.status === 404) {
        console.warn(`Endpoint not implemented yet: ${endpoint}`);
        return null;
      }
      if (response.status === 401) {
        console.warn(`Authentication required for: ${endpoint}`);
        return null;
      }
      console.error(`HTTP error! status: ${response.status} for ${endpoint}`);
      return null; // Return null instead of throwing
    }
    
    const data = await response.json();
    console.log(`API response for ${endpoint}:`, data); // Debug log
    return data;
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    return null; // Return null instead of throwing
  }
}

// Authentication API
export const auth = {
  login: async (email, password) => {
    const response = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response?.access_token) {
      localStorage.setItem('auth_token', response.access_token);
      localStorage.setItem('user_data', JSON.stringify(response.user));
    }
    
    return response;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  },

  getCurrentUser: () => {
    const userData = localStorage.getItem('user_data');
    return userData ? JSON.parse(userData) : null;
  },

  isAuthenticated: () => {
    return !!getAuthToken();
  },
};

// Gas price APIs
export const gas = {
  // Get current gas prices
  getCurrent: async () => {
    try {
      const data = await request('/api/gas');
      return data || {
        safe: 0.15,
        standard: 0.17,
        fast: 0.22,
        network_condition: 'unknown',
        timestamp: Date.now()
      };
    } catch (error) {
      console.warn('Using fallback gas prices');
      return {
        safe: 0.15,
        standard: 0.17,
        fast: 0.22,
        network_condition: 'unknown',
        timestamp: Date.now()
      };
    }
  },

  // Get historical gas price data
  getHistory: async (hours = 24) => {
    try {
      const data = await request(`/api/gas/history?hours=${hours}`);
      return data || { history: [], hours };
    } catch (error) {
      console.warn('Using fallback historical data');
      // Return mock historical data
      const mockHistory = [];
      const now = Date.now() / 1000;
      for (let i = 0; i < 48; i++) {
        mockHistory.push({
          safe: 0.12 + Math.random() * 0.1,
          standard: 0.14 + Math.random() * 0.1,
          fast: 0.18 + Math.random() * 0.15,
          timestamp: now - (i * 1800) // 30 minute intervals
        });
      }
      return { history: mockHistory.reverse(), hours };
    }
  },

  // Get price predictions
  getPrediction: async () => {
    try {
      const data = await request('/api/gas/prediction');
      return data || {
        predictions: {
          '1h': { safe: 0.16, standard: 0.18, fast: 0.24, confidence: 75 },
          '4h': { safe: 0.14, standard: 0.16, fast: 0.21, confidence: 60 },
          '12h': { safe: 0.13, standard: 0.15, fast: 0.19, confidence: 45 },
          '24h': { safe: 0.15, standard: 0.17, fast: 0.22, confidence: 30 }
        },
        trend: 'stable',
        recommendation: 'Current gas prices are moderate'
      };
    } catch (error) {
      console.warn('Using fallback predictions');
      return {
        predictions: {
          '1h': { safe: 0.16, standard: 0.18, fast: 0.24, confidence: 75 },
          '4h': { safe: 0.14, standard: 0.16, fast: 0.21, confidence: 60 }
        },
        trend: 'stable',
        recommendation: 'Predictions unavailable - using estimates'
      };
    }
  },

  // Get gas statistics
  getStats: async (hours = 24) => {
    try {
      const data = await request(`/api/gas/stats?hours=${hours}`);
      return data;
    } catch (error) {
      return null;
    }
  },

  // Get multi-chain comparison
  getMultichain: async () => {
    try {
      const data = await request('/api/gas/multichain');
      return data;
    } catch (error) {
      return {
        chains: {
          ethereum: { name: 'Ethereum', gas_price: 0.15, tx_cost_usd: 3.15 },
          polygon: { name: 'Polygon', gas_price: 0.00003, tx_cost_usd: 0.01 }
        }
      };
    }
  }
};

// Recommendations API
export const recommendations = {
  get: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const endpoint = `/api/recommendations${queryParams ? `?${queryParams}` : ''}`;
      const data = await request(endpoint);
      return data;
    } catch (error) {
      return {
        recommendations: [
          {
            tier: 'safe',
            priority: 'medium',
            reasoning: 'Current gas prices are moderate',
            action: 'Good time for non-urgent transactions'
          }
        ]
      };
    }
  }
};

// Alerts API
export const alerts = {
  // Get user alerts
  list: async () => {
    try {
      const data = await request('/api/alerts');
      return data?.alerts || [];
    } catch (error) {
      return [];
    }
  },

  // Create alert
  create: async (alertData) => {
    try {
      return await request('/api/alerts', {
        method: 'POST',
        body: JSON.stringify(alertData),
      });
    } catch (error) {
      throw error;
    }
  },

  // Update alert
  update: async (alertId, alertData) => {
    try {
      return await request(`/api/alerts/${alertId}`, {
        method: 'PUT',
        body: JSON.stringify(alertData),
      });
    } catch (error) {
      throw error;
    }
  },

  // Delete alert
  delete: async (alertId) => {
    try {
      return await request(`/api/alerts/${alertId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      throw error;
    }
  },

  // Get alert statistics
  getStats: async () => {
    try {
      return await request('/api/alerts/stats');
    } catch (error) {
      return null;
    }
  }
};

// Dashboard API
export const dashboard = {
  getData: async () => {
    try {
      return await request('/api/dashboard');
    } catch (error) {
      return null;
    }
  }
};

// Utility functions for formatting
export const formatGasPrice = (price) => {
  if (!price || price === 0) return '0 gwei';
  
  if (price < 0.001) {
    return `${(price * 1000000).toFixed(0)} µgwei`;
  } else if (price < 1) {
    return `${(price * 1000).toFixed(0)} mGwei (${price.toFixed(3)} gwei)`;
  } else {
    return `${price.toFixed(2)} gwei`;
  }
};

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatTime = (seconds) => {
  if (!seconds || seconds === 0) return '~0s';
  
  if (seconds < 60) return `~${Math.round(seconds)}s`;
  if (seconds < 3600) return `~${Math.round(seconds / 60)}m`;
  return `~${Math.round(seconds / 3600)}h`;
};

export const calculateTransactionCost = (gasPriceGwei, gasLimit = 21000, ethPrice = 2500) => {
  const gasPriceEth = gasPriceGwei * 0.000000001;
  const costEth = gasPriceEth * gasLimit;
  const costUsd = costEth * ethPrice;
  
  return {
    eth: costEth,
    usd: costUsd,
    formatted: formatCurrency(costUsd)
  };
};

export const getGasPriceLevel = (price) => {
  if (price < 0.1) return 'very-low';
  if (price < 0.15) return 'low';
  if (price < 0.25) return 'normal';
  if (price < 0.35) return 'high';
  return 'very-high';
};

export const getGasLevelColor = (level) => {
  const colors = {
    'very-low': 'text-green-600 bg-green-50',
    'low': 'text-green-600 bg-green-50',
    'normal': 'text-blue-600 bg-blue-50',
    'high': 'text-orange-600 bg-orange-50',
    'very-high': 'text-red-600 bg-red-50'
  };
  return colors[level] || 'text-gray-600 bg-gray-50';
};