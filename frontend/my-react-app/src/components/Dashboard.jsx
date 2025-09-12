import React, { useState } from 'react';
import { 
  useCurrentGasPrice, 
  useGasHistory, 
  usePricePrediction, 
  useRecommendations,
  useAlerts 
} from '../hooks/useGasData.jsx';
import GasCard from './GasCard';
import GasChart from './GasChart';
import TransactionRecommendations from './TransactionRecommendations';
import PricePrediction from './PricePrediction';
import AlertsPanel from './AlertsPanel';
import { 
  Activity, 
  TrendingUp, 
  Clock, 
  Settings, 
  RefreshCw,
  User,
  ChevronRight,
  BarChart3,
  Bell,
  Zap,
  DollarSign,
  Timer,
  Shield
} from 'lucide-react';

const Dashboard = () => {
  const [refreshing, setRefreshing] = useState(false);

  // Fetch all data
  const { data: gasData, loading: gasLoading, error: gasError, refetch: refetchGas } = useCurrentGasPrice();
  const { data: historyData, loading: historyLoading, error: historyError, refetch: refetchHistory } = useGasHistory();
  const { data: predictionData, loading: predictionLoading } = usePricePrediction();
  const { data: recommendationData, loading: recommendationLoading } = useRecommendations();
  const { data: alertsData, loading: alertsLoading } = useAlerts();

  const isAuthenticated = !!localStorage.getItem('access_token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleRefreshAll = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchGas(), refetchHistory()]);
    } finally {
      setTimeout(() => setRefreshing(false), 1000);
    }
  };

  // Calculate savings potential
  const calculatePotentialSavings = () => {
    if (!gasData) return 0;
    const fastCost = gasData.fast * 21000 / 1e9 * 2500;
    const safeCost = gasData.safe * 21000 / 1e9 * 2500;
    return fastCost - safeCost;
  };

  const getMarketCondition = () => {
    if (!gasData) return { text: 'Chargement...', color: 'gray', icon: Clock };
    const avgGas = (gasData.safe + gasData.standard + gasData.fast) / 3;
    
    if (avgGas > 0.3) return { text: 'Congestionné', color: 'red', icon: TrendingUp };
    if (avgGas > 0.2) return { text: 'Modéré', color: 'yellow', icon: Activity };
    if (avgGas > 0.15) return { text: 'Normal', color: 'blue', icon: BarChart3 };
    return { text: 'Optimal', color: 'green', icon: Shield };
  };

  const marketCondition = getMarketCondition();
  const MarketIcon = marketCondition.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Top Navigation Bar */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo & Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Gas Tracker</h1>
                  <p className="text-xs text-gray-500">Optimisation des frais Ethereum</p>
                </div>
              </div>
            </div>

            {/* User & Actions */}
            <div className="flex items-center space-x-4">
              {/* Market Status */}
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full bg-${marketCondition.color}-100 text-${marketCondition.color}-800`}>
                <MarketIcon className="w-4 h-4" />
                <span className="text-sm font-medium">{marketCondition.text}</span>
              </div>

              {/* Refresh Button */}
              <button
                onClick={handleRefreshAll}
                disabled={refreshing}
                className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="text-sm">Actualiser</span>
              </button>

              {/* User Menu */}
              {isAuthenticated && (
                <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{user.full_name || 'Utilisateur'}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Authentication Alert */}
        {!isAuthenticated && (
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
            <div className="flex items-center">
              <Shield className="w-5 h-5 text-amber-400 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-amber-800">Authentification requise</h3>
                <p className="text-sm text-amber-700 mt-1">Connectez-vous pour accéder aux données temps réel et fonctionnalités avancées.</p>
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Current Gas Price */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Prix Gaz Actuel</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {gasData?.standard ? 
                    (gasData.standard < 1 ? `${(gasData.standard * 1000).toFixed(0)} mGwei` : `${gasData.standard.toFixed(2)} gwei`)
                    : '--'
                  }
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Potential Savings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Économies Potentielles</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  ${calculatePotentialSavings().toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Network Health */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">État Réseau</p>
                <p className={`text-2xl font-bold mt-1 text-${marketCondition.color}-600`}>
                  {marketCondition.text}
                </p>
              </div>
              <div className={`w-12 h-12 bg-${marketCondition.color}-100 rounded-lg flex items-center justify-center`}>
                <MarketIcon className={`w-6 h-6 text-${marketCondition.color}-600`} />
              </div>
            </div>
          </div>

          {/* Data Points */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Points de Données</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {historyData?.history?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Gas Price Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <GasCard
            type="safe"
            gasPrice={gasData?.safe || 0}
            timeEstimate={180}
            trend="stable"
          />
          <GasCard
            type="standard"
            gasPrice={gasData?.standard || 0}
            timeEstimate={90}
            trend="stable"
          />
          <GasCard
            type="fast"
            gasPrice={gasData?.fast || 0}
            timeEstimate={30}
            trend="stable"
          />
        </div>

        {/* Main Chart Section */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Historique des Prix</h2>
                  <p className="text-sm text-gray-600">Évolution des prix du gaz sur 24 heures</p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Temps réel</span>
                </div>
              </div>
            </div>
            
            <GasChart
              data={historyData}
              loading={historyLoading}
              timeframe="24h"
            />
          </div>
        </div>

        {/* Secondary Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Price Predictions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-purple-50">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Prédictions IA</h3>
                  <p className="text-sm text-gray-600">Analyse prédictive des prix</p>
                </div>
              </div>
            </div>
            
            <PricePrediction
              gasData={gasData}
              predictionData={predictionData}
              loading={predictionLoading}
            />
          </div>

          {/* Transaction Recommendations */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Recommandations</h3>
                  <p className="text-sm text-gray-600">Optimisation des transactions</p>
                </div>
              </div>
            </div>
            
            <TransactionRecommendations
              gasData={gasData}
              recommendationData={recommendationData}
              loading={recommendationLoading}
            />
          </div>
        </div>

        {/* Alerts Section */}
        <div className="mt-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-yellow-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Bell className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Alertes de Prix</h3>
                    <p className="text-sm text-gray-600">Notifications et seuils personnalisés</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            
            <AlertsPanel
              alertsData={alertsData}
              gasData={gasData}
              loading={alertsLoading}
            />
          </div>
        </div>

        {/* Footer Stats */}
        <div className="mt-12 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">24/7</div>
              <div className="text-sm text-gray-600">Surveillance</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">~30s</div>
              <div className="text-sm text-gray-600">Mise à jour</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{alertsData?.alerts?.length || 0}</div>
              <div className="text-sm text-gray-600">Alertes actives</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">v2.0</div>
              <div className="text-sm text-gray-600">Version</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;