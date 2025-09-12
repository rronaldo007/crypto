import React from 'react';
import { 
  ArrowRight, 
  Zap, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  DollarSign,
  Activity
} from 'lucide-react';

const TransactionRecommendations = ({ gasData, recommendationData, loading = false }) => {
  // Generate intelligent recommendations based on current gas prices
  const generateRecommendations = () => {
    if (!gasData) return [];

    const { safe, standard, fast } = gasData;
    
    // Determine market conditions
    let marketCondition = 'optimal';
    if (fast > 0.3) marketCondition = 'critical';
    else if (fast > 0.25) marketCondition = 'elevated';
    else if (fast > 0.2) marketCondition = 'good';

    // Base transaction types with analysis
    const transactionTypes = [
      {
        type: 'Simple Transfer',
        gasLimit: 21000,
        urgency: 'low',
        icon: ArrowRight,
        description: 'Transfert ETH basique'
      },
      {
        type: 'Token Swap',
        gasLimit: 150000,
        urgency: 'medium',
        icon: Activity,
        description: 'Échange de tokens DeFi'
      },
      {
        type: 'NFT Mint',
        gasLimit: 200000,
        urgency: 'medium',
        icon: Zap,
        description: 'Création de NFT'
      },
      {
        type: 'DeFi Protocol',
        gasLimit: 300000,
        urgency: 'high',
        icon: TrendingUp,
        description: 'Interaction protocole DeFi'
      },
      {
        type: 'Custom Contract',
        gasLimit: 100000,
        urgency: 'medium',
        icon: CheckCircle,
        description: 'Contrat intelligent personnalisé'
      }
    ];

    return transactionTypes.map(tx => {
      // Calculate costs for each gas tier
      const costs = {
        safe: (safe * tx.gasLimit) / 1e9 * 2500, // ETH price approx
        standard: (standard * tx.gasLimit) / 1e9 * 2500,
        fast: (fast * tx.gasLimit) / 1e9 * 2500
      };

      // Determine recommended gas tier based on urgency and current prices
      let recommended = 'safe';
      let reason = 'Réseau peu congestionné, gaz économique suffisant';

      if (tx.urgency === 'high' && fast < 0.25) {
        recommended = 'standard';
        reason = 'Transaction critique, gaz standard recommandé';
      } else if (tx.urgency === 'high' && fast >= 0.25) {
        recommended = 'fast';
        reason = 'Transaction critique sur réseau congestionné';
      } else if (marketCondition === 'critical' && tx.urgency !== 'low') {
        recommended = 'fast';
        reason = 'Réseau très congestionné, gaz rapide nécessaire';
      } else if (marketCondition === 'good' && tx.urgency === 'medium') {
        recommended = 'standard';
        reason = 'Conditions normales, gaz standard optimal';
      }

      // Time estimates (rough approximation)
      const timeEstimates = {
        safe: tx.urgency === 'low' ? 120 : 180,
        standard: tx.urgency === 'low' ? 60 : 90,
        fast: tx.urgency === 'low' ? 30 : 45
      };

      return {
        ...tx,
        costs,
        recommended,
        reason,
        timeEstimate: timeEstimates[recommended],
        savings: costs.fast - costs[recommended],
        marketCondition
      };
    });
  };

  // Use backend data if available, otherwise generate recommendations
  const recommendations = recommendationData?.recommendations || generateRecommendations();

  // Icon component mapper to avoid import issues
  const getIconComponent = (iconName) => {
    const iconMap = {
      'ArrowRight': ArrowRight,
      'Activity': Activity,
      'Zap': Zap,
      'TrendingUp': TrendingUp,
      'CheckCircle': CheckCircle,
      'Clock': Clock
    };
    return iconMap[iconName] || ArrowRight;
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRecommendedColor = (recommended) => {
    switch (recommended) {
      case 'safe': return 'text-green-700 bg-green-50 border-green-200';
      case 'standard': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'fast': return 'text-orange-700 bg-orange-50 border-orange-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
    return `$${Number(amount).toFixed(2)}`;
  };

  const formatTime = (seconds) => {
    if (!seconds) return '~0s';
    if (seconds < 60) return `~${seconds}s`;
    return `~${Math.round(seconds / 60)}m`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Transaction Recommendations</h3>
            <p className="text-sm text-gray-500">Analyse intelligente des coûts de transaction</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Transaction Recommendations</h3>
            <p className="text-sm text-gray-500">Analyse intelligente des coûts de transaction</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32 text-gray-500">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Recommendations will appear here once gas data is available.</p>
            <p className="text-sm mt-2">Connectez-vous pour voir les recommandations</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Zap className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Transaction Recommendations</h3>
          <p className="text-sm text-gray-500">
            Analyse pour {recommendations.length} types de transactions
          </p>
        </div>
      </div>

      {/* Market condition indicator */}
      {gasData && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-gray-900">Conditions réseau:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                gasData.fast > 0.3 ? 'bg-red-100 text-red-700' :
                gasData.fast > 0.2 ? 'bg-yellow-100 text-yellow-700' :
                'bg-green-100 text-green-700'
              }`}>
                {gasData.fast > 0.3 ? 'Critique' :
                 gasData.fast > 0.2 ? 'Élevé' : 'Optimal'}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              Gaz rapide: {gasData.fast.toFixed(3)} gwei
            </div>
          </div>
        </div>
      )}

      {/* Recommendations list */}
      <div className="space-y-4">
        {recommendations.map((rec, index) => {
          const IconComponent = getIconComponent(rec.icon);
          
          return (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              {/* Transaction header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <IconComponent className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{rec.type}</h4>
                    <p className="text-sm text-gray-500">{rec.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(rec.urgency)}`}>
                    {rec.urgency === 'low' ? 'Faible' : rec.urgency === 'medium' ? 'Moyen' : 'Élevé'}
                  </span>
                </div>
              </div>

              {/* Recommendation */}
              <div className={`p-3 rounded-lg border ${getRecommendedColor(rec.recommended)} mb-3`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span className="font-medium">
                      Recommandé: {rec.recommended === 'safe' ? 'Économique' : 
                                  rec.recommended === 'standard' ? 'Standard' : 'Rapide'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">
                      {formatCurrency(rec.costs?.[rec.recommended] || rec.cost)}
                    </div>
                    <div className="text-sm opacity-75">
                      {formatTime(rec.timeEstimate || rec.time)}
                    </div>
                  </div>
                </div>
                <p className="text-sm mt-2 opacity-90">
                  {rec.reason}
                </p>
              </div>

              {/* Cost comparison */}
              {rec.costs && (
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="text-center p-2 bg-green-50 rounded">
                    <div className="font-medium text-green-800">Économique</div>
                    <div className="text-green-600">{formatCurrency(rec.costs.safe)}</div>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <div className="font-medium text-blue-800">Standard</div>
                    <div className="text-blue-600">{formatCurrency(rec.costs.standard)}</div>
                  </div>
                  <div className="text-center p-2 bg-orange-50 rounded">
                    <div className="font-medium text-orange-800">Rapide</div>
                    <div className="text-orange-600">{formatCurrency(rec.costs.fast)}</div>
                  </div>
                </div>
              )}

              {/* Savings indicator */}
              {rec.savings > 0 && (
                <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
                  <DollarSign className="w-4 h-4" />
                  <span>Économies: {formatCurrency(rec.savings)} vs gaz rapide</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Recommandations basées sur les conditions réseau actuelles</span>
          <span>Mis à jour en temps réel</span>
        </div>
      </div>
    </div>
  );
};

export default TransactionRecommendations;