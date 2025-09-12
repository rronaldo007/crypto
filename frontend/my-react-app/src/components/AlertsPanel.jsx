import React, { useState } from 'react';
import { 
  Bell, 
  Plus, 
  Settings, 
  Trash2, 
  CheckCircle,
  AlertTriangle,
  Clock,
  Target,
  Zap
} from 'lucide-react';

const AlertsPanel = ({ alertsData, gasData, loading = false }) => {
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [newAlert, setNewAlert] = useState({
    type: 'price_threshold',
    condition: 'below',
    value: '',
    gasType: 'fast'
  });

  // Format alerts data
  const alerts = alertsData?.alerts || [
    {
      id: 1,
      type: 'price_threshold',
      condition: 'below',
      value: 0.2,
      gasType: 'fast',
      active: true,
      created_at: new Date().toISOString(),
      triggered: false
    },
    {
      id: 2,
      type: 'price_threshold', 
      condition: 'above',
      value: 0.3,
      gasType: 'fast',
      active: true,
      created_at: new Date().toISOString(),
      triggered: false
    }
  ];

  const handleCreateAlert = () => {
    if (!newAlert.value) return;
    
    // Here you would normally call an API to create the alert
    console.log('Creating alert:', newAlert);
    setShowCreateAlert(false);
    setNewAlert({
      type: 'price_threshold',
      condition: 'below', 
      value: '',
      gasType: 'fast'
    });
  };

  const handleDeleteAlert = (alertId) => {
    console.log('Deleting alert:', alertId);
    // API call to delete alert
  };

  const handleToggleAlert = (alertId) => {
    console.log('Toggling alert:', alertId);
    // API call to toggle alert active status
  };

  const checkAlertStatus = (alert) => {
    if (!gasData) return { triggered: false, current: null };
    
    const currentPrice = gasData[alert.gasType || 'fast'];
    const threshold = alert.value;
    
    let triggered = false;
    if (alert.condition === 'below' && currentPrice < threshold) triggered = true;
    if (alert.condition === 'above' && currentPrice > threshold) triggered = true;
    
    return { triggered, current: currentPrice };
  };

  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'price_threshold': return Target;
      case 'time_based': return Clock;
      case 'network_congestion': return Zap;
      default: return Bell;
    }
  };

  const getConditionText = (condition) => {
    return condition === 'below' ? 'en dessous de' : 'au dessus de';
  };

  const getGasTypeText = (gasType) => {
    switch (gasType) {
      case 'safe': return 'Économique';
      case 'standard': return 'Standard';  
      case 'fast': return 'Rapide';
      default: return 'Rapide';
    }
  };

  const formatGwei = (value) => {
    if (value < 1) return `${(value * 1000).toFixed(0)} mGwei`;
    return `${value.toFixed(3)} gwei`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <Bell className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Alertes Gas</h3>
            <p className="text-sm text-gray-500">Notifications automatiques sur les prix</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <Bell className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Alertes Gas</h3>
            <p className="text-sm text-gray-500">
              {alerts.length} alerte{alerts.length !== 1 ? 's' : ''} configurée{alerts.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateAlert(true)}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle</span>
        </button>
      </div>

      {/* Current gas prices for reference */}
      {gasData && (
        <div className="mb-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-gray-600" />
            <span className="font-medium text-gray-900">Prix actuels:</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-medium text-green-700">Économique</div>
              <div className="text-green-600">{formatGwei(gasData.safe)}</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-blue-700">Standard</div>
              <div className="text-blue-600">{formatGwei(gasData.standard)}</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-orange-700">Rapide</div>
              <div className="text-orange-600">{formatGwei(gasData.fast)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Create alert form */}
      {showCreateAlert && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-gray-900 mb-3">Créer une nouvelle alerte</h4>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de gaz
              </label>
              <select
                value={newAlert.gasType}
                onChange={(e) => setNewAlert({...newAlert, gasType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="safe">Économique</option>
                <option value="standard">Standard</option>
                <option value="fast">Rapide</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Condition
              </label>
              <select
                value={newAlert.condition}
                onChange={(e) => setNewAlert({...newAlert, condition: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="below">En dessous de</option>
                <option value="above">Au dessus de</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prix seuil (gwei)
            </label>
            <input
              type="number"
              step="0.001"
              value={newAlert.value}
              onChange={(e) => setNewAlert({...newAlert, value: e.target.value})}
              placeholder="0.200"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCreateAlert}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Créer l'alerte
            </button>
            <button
              onClick={() => setShowCreateAlert(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Alerts list */}
      <div className="space-y-3">
        {alerts.map((alert) => {
          const status = checkAlertStatus(alert);
          const IconComponent = getAlertTypeIcon(alert.type);
          
          return (
            <div 
              key={alert.id}
              className={`border rounded-lg p-4 transition-all ${
                status.triggered 
                  ? 'border-yellow-300 bg-yellow-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    status.triggered 
                      ? 'bg-yellow-200' 
                      : alert.active 
                        ? 'bg-green-100' 
                        : 'bg-gray-100'
                  }`}>
                    {status.triggered ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    ) : (
                      <IconComponent className={`w-4 h-4 ${
                        alert.active ? 'text-green-600' : 'text-gray-400'
                      }`} />
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {getGasTypeText(alert.gasType)} {getConditionText(alert.condition)} {formatGwei(alert.value)}
                      </span>
                      
                      {status.triggered && (
                        <span className="px-2 py-1 bg-yellow-200 text-yellow-800 text-xs rounded-full font-medium">
                          DÉCLENCHÉE
                        </span>
                      )}
                      
                      {!alert.active && (
                        <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded-full">
                          Désactivée
                        </span>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-500 mt-1">
                      {status.current && (
                        <span>Prix actuel: {formatGwei(status.current)} • </span>
                      )}
                      Créée le {new Date(alert.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleAlert(alert.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      alert.active 
                        ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                    }`}
                    title={alert.active ? 'Désactiver l\'alerte' : 'Activer l\'alerte'}
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    title="Supprimer l'alerte"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {alerts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">Aucune alerte configurée</p>
            <p className="text-sm">Créez votre première alerte pour être notifié des changements de prix</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Settings className="w-3 h-3" />
            <span>Alertes vérifiées toutes les 30 secondes</span>
          </div>
          <span>
            {alerts.filter(a => a.active).length} active{alerts.filter(a => a.active).length !== 1 ? 's' : ''} sur {alerts.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;