import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api.jsx';

// Hook for current gas prices (derived from latest history data)
export const useCurrentGasPrice = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCurrentGas = useCallback(async () => {
    try {
      setLoading(true);
      
      // Skip /api/gas since it doesn't exist, go directly to history
      const historyResponse = await api.getGasHistory();
      console.log('History response for current gas:', historyResponse);
      
      if (historyResponse?.history?.length > 0) {
        // Get the most recent price from history
        const latest = historyResponse.history[historyResponse.history.length - 1];
        console.log('Latest gas data:', latest);
        
        setData({
          safe: Number(latest.safe),
          standard: Number(latest.standard),
          fast: Number(latest.fast),
          timestamp: new Date(latest.timestamp * 1000).toISOString()
        });
        setError(null);
      } else {
        // Fallback to mock data
        console.log('Using fallback mock data for current gas');
        setData({
          safe: 0.154,
          standard: 0.178,
          fast: 0.203,
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error('Error fetching current gas:', err);
      setError(err.message);
      // Mock data as fallback
      setData({
        safe: 0.154,
        standard: 0.178,
        fast: 0.203,
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentGas();
    
    const interval = setInterval(fetchCurrentGas, 15000);
    return () => clearInterval(interval);
  }, [fetchCurrentGas]);

  return { data, loading, error, refetch: fetchCurrentGas };
};

// Hook for gas price history (24-hour chart data)
export const useGasHistory = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching gas history...');
      
      const response = await api.getGasHistory();
      console.log('Gas history response:', response);
      
      // Check if user is logged in
      const token = localStorage.getItem('access_token');
      console.log('Auth token exists:', !!token);
      
      if (response && response.history) {
        console.log('Setting real history data, entries:', response.history.length);
        setData(response);
        setError(null);
      } else {
        console.log('No history data, using mock data');
        // Provide mock data if authentication fails or no data
        setData({
          history: Array.from({ length: 24 }, (_, i) => ({
            timestamp: Date.now() / 1000 - (24 - i) * 3600,
            safe: 0.15 + Math.random() * 0.05,
            standard: 0.18 + Math.random() * 0.06,
            fast: 0.22 + Math.random() * 0.08,
          })),
          hours: 24
        });
      }
    } catch (err) {
      console.error('Error fetching gas history:', err);
      setError(err.message);
      
      // Check if it's an auth error
      if (err.message.includes('Authentication required')) {
        console.log('Authentication required for gas history');
      }
      
      // Provide mock data as fallback
      setData({
        history: Array.from({ length: 24 }, (_, i) => ({
          timestamp: Date.now() / 1000 - (24 - i) * 3600,
          safe: 0.15 + Math.random() * 0.05,
          standard: 0.18 + Math.random() * 0.06,
          fast: 0.22 + Math.random() * 0.08,
        })),
        hours: 24
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    
    // Refresh every 30 seconds to get latest data
    const interval = setInterval(fetchHistory, 30000);
    return () => clearInterval(interval);
  }, [fetchHistory]);

  return { data, loading, error, refetch: fetchHistory };
};

// Hook for price predictions (uses mock data since backend endpoint doesn't exist)
export const usePricePrediction = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPrediction = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching price predictions...');
      
      const response = await api.getGasPrediction();
      console.log('Prediction response:', response);
      
      setData(response);
      setError(null);
    } catch (err) {
      console.error('Error fetching predictions:', err);
      setError(err.message);
      // This endpoint doesn't exist yet, so we'll get mock data from api.js
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrediction();
    
    const interval = setInterval(fetchPrediction, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [fetchPrediction]);

  return { data, loading, error, refetch: fetchPrediction };
};

// Hook for transaction recommendations
export const useRecommendations = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Fetching recommendations...');
      
      const response = await api.getRecommendations();
      console.log('Recommendations response:', response);
      
      setData(response);
      setError(null);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError(err.message);
      // This endpoint doesn't exist yet, so we'll get mock data from api.js
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
    
    const interval = setInterval(fetchRecommendations, 30000);
    return () => clearInterval(interval);
  }, [fetchRecommendations]);

  return { data, loading, error, refetch: fetchRecommendations };
};

// Hook for gas alerts
export const useAlerts = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.getAlerts();
      setData(response);
      setError(null);
    } catch (err) {
      setError(err.message);
      // Mock alerts data
      setData({
        alerts: [
          {
            id: 1,
            type: 'price_threshold',
            condition: 'below',
            value: 0.2,
            active: true,
            created_at: new Date().toISOString()
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return { data, loading, error, refetch: fetchAlerts };
};

// Hook for multi-chain data
export const useMultiChainData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMultiChain = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.getMultichainData();
      setData(response);
      setError(null);
    } catch (err) {
      setError(err.message);
      // Mock multi-chain data
      setData({
        chains: [
          { name: 'Ethereum', symbol: 'ETH', gas: 0.203, cost: 1.81, time: 30 },
          { name: 'Polygon', symbol: 'MATIC', gas: 0.008, cost: 0.02, time: 5 },
          { name: 'BSC', symbol: 'BNB', gas: 0.032, cost: 0.12, time: 8 },
          { name: 'Arbitrum', symbol: 'ARB', gas: 0.012, cost: 0.18, time: 15 },
        ]
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMultiChain();
    
    const interval = setInterval(fetchMultiChain, 60000);
    return () => clearInterval(interval);
  }, [fetchMultiChain]);

  return { data, loading, error, refetch: fetchMultiChain };
};

// Hook for chain comparison (alias for multi-chain data)
export const useChainComparison = () => {
  return useMultiChainData();
};