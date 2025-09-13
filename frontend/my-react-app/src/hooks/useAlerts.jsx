import { useState, useEffect } from 'react';

// Mock alerts API
const mockAlertsApi = {
  list: () => Promise.resolve([
    { 
      id: 1, 
      type: 'price_above', 
      value: 35.0, 
      active: true, 
      chain: 'Ethereum',
      triggered: false,
      created: '2024-01-15T10:30:00Z',
      name: 'High Gas Alert',
      description: 'Alert when gas exceeds 35 gwei',
      triggerCount: 3,
      lastTriggered: '2024-01-14T16:45:00Z',
      conditions: ['weekdays_only', 'business_hours']
    },
    { 
      id: 2, 
      type: 'price_below', 
      value: 20.0, 
      active: true, 
      chain: 'Ethereum',
      triggered: false,
      created: '2024-01-10T14:20:00Z',
      name: 'Low Gas Opportunity',
      description: 'Optimal timing for transactions',
      triggerCount: 12,
      lastTriggered: '2024-01-13T03:22:00Z',
      conditions: ['any_time']
    },
    { 
      id: 3, 
      type: 'price_change', 
      value: 15.0, 
      active: false, 
      chain: 'Polygon',
      triggered: true,
      created: '2024-01-08T09:15:00Z',
      name: 'Volatility Alert',
      description: '15% price change notification',
      triggerCount: 5,
      lastTriggered: '2024-01-15T11:30:00Z',
      conditions: ['exclude_weekends']
    },
    { 
      id: 4, 
      type: 'congestion', 
      value: 80.0, 
      active: true, 
      chain: 'Ethereum',
      triggered: false,
      created: '2024-01-12T18:45:00Z',
      name: 'Network Congestion',
      description: 'High network utilization warning',
      triggerCount: 8,
      lastTriggered: '2024-01-14T20:15:00Z',
      conditions: ['high_priority']
    }
  ]),
  create: (alert) => Promise.resolve({ 
    id: Date.now(), 
    ...alert, 
    created: new Date().toISOString(),
    triggerCount: 0,
    lastTriggered: null,
    triggered: false
  }),
  update: (id, alert) => Promise.resolve({ id, ...alert }),
  delete: (id) => Promise.resolve({ success: true }),
  toggle: (id) => Promise.resolve({ success: true })
};

// Mock auth check
const isAuthenticated = () => localStorage.getItem('gasTracker_auth') === 'true';

// Hook for alerts management
export const useAlerts = () => {
  const [alertsData, setAlertsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated()) {
        setError('Authentication required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await mockAlertsApi.list();
        setAlertsData(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
    
    // Set up periodic refresh
    const interval = setInterval(fetchData, 60000); // Refresh every minute
    
    return () => clearInterval(interval);
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await mockAlertsApi.list();
      setAlertsData(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const createAlert = async (alertData) => {
    try {
      const newAlert = await mockAlertsApi.create({
        ...alertData,
        active: true,
        triggered: false
      });
      setAlertsData(prev => [...prev, newAlert]);
      return newAlert;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateAlert = async (alertId, alertData) => {
    try {
      const updatedAlert = await mockAlertsApi.update(alertId, alertData);
      setAlertsData(prev => 
        prev.map(alert => 
          alert.id === alertId ? { ...alert, ...updatedAlert } : alert
        )
      );
      return updatedAlert;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteAlert = async (alertId) => {
    try {
      await mockAlertsApi.delete(alertId);
      setAlertsData(prev => prev.filter(alert => alert.id !== alertId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const toggleAlert = async (alertId) => {
    try {
      await mockAlertsApi.toggle(alertId);
      setAlertsData(prev => 
        prev.map(alert => 
          alert.id === alertId ? { ...alert, active: !alert.active } : alert
        )
      );
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getAlertsByStatus = (status) => {
    switch (status) {
      case 'active':
        return alertsData.filter(alert => alert.active);
      case 'inactive':
        return alertsData.filter(alert => !alert.active);
      case 'triggered':
        return alertsData.filter(alert => alert.triggered);
      default:
        return alertsData;
    }
  };

  const getAlertStats = () => {
    return {
      total: alertsData.length,
      active: alertsData.filter(alert => alert.active).length,
      inactive: alertsData.filter(alert => !alert.active).length,
      triggered: alertsData.filter(alert => alert.triggered).length,
      totalTriggers: alertsData.reduce((sum, alert) => sum + alert.triggerCount, 0)
    };
  };

  return { 
    alertsData, 
    loading, 
    error, 
    refetch,
    createAlert,
    updateAlert,
    deleteAlert,
    toggleAlert,
    getAlertsByStatus,
    getAlertStats
  };
};