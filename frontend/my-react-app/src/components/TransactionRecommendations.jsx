import React from 'react';

const TransactionRecommendations = ({ gasData, recommendationsData, loading, error }) => {
  // Debug logging
  console.log('TransactionRecommendations received:', { gasData, recommendationsData, loading, error });

  // Loading state
  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-gray-100 rounded-lg p-4">
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
                <div className="h-2 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-500 text-2xl mb-2">⚠️</div>
        <h3 className="font-semibold text-gray-900 mb-2">Erreur de recommandations</h3>
        <p className="text-gray-600 text-sm">
          Impossible de charger les recommandations
        </p>
      </div>
    );
  }

  // No data state
  if (!recommendationsData || !recommendationsData.recommendations) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-400 text-2xl mb-2">⚡</div>
        <h3 className="font-semibold text-gray-900 mb-2">Recommandations</h3>
        <p className="text-gray-600 text-sm mb-4">
          Recommendations will appear here once gas data is available.
        </p>
        <p className="text-xs text-gray-500">
          Connectez-vous pour voir les recommandations
        </p>
      </div>
    );
  }

  const { recommendations, current_prices, cost_analysis, market_context, specific_advice } = recommendationsData;

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get tier color
  const getTierColor = (tier) => {
    switch (tier) {
      case 'safe':
        return 'text-green-600';
      case 'standard':
        return 'text-blue-600';
      case 'fast':
        return 'text-orange-600';
      case 'wait':
        return 'text-purple-600';
      case 'alternative_chain':
        return 'text-indigo-600';
      default:
        return 'text-gray-600';
    }
  };

  // Get tier icon
  const getTierIcon = (tier) => {
    switch (tier) {
      case 'safe':
        return '🐢';
      case 'standard':
        return '⚡';
      case 'fast':
        return '🚀';
      case 'wait':
        return '⏰';
      case 'alternative_chain':
        return '🔗';
      case 'immediate':
        return '⚡';
      default:
        return '💡';
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Optimisation des transactions</h3>
        {market_context && (
          <div className="text-xs text-gray-500 space-y-1">
            <div>Congestion réseau: {market_context.network_congestion}</div>
            {market_context.current_vs_6h_avg && (
              <div>Évolution 6h: {market_context.current_vs_6h_avg}</div>
            )}
          </div>
        )}
      </div>

      {/* Current Prices Summary */}
      {current_prices && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Prix actuels</h4>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="text-center">
              <div className="text-gray-600">Économique</div>
              <div className="font-semibold text-green-600">
                {current_prices.safe?.toFixed(3)} gwei
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Standard</div>
              <div className="font-semibold text-blue-600">
                {current_prices.standard?.toFixed(3)} gwei
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Rapide</div>
              <div className="font-semibold text-orange-600">
                {current_prices.fast?.toFixed(3)} gwei
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="space-y-4 mb-6">
        {recommendations.map((rec, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getTierIcon(rec.tier)}</span>
                <div>
                  <div className={`font-medium ${getTierColor(rec.tier)} capitalize`}>
                    {rec.tier === 'wait' ? 'Attendre' :
                     rec.tier === 'alternative_chain' ? 'Chain alternative' :
                     rec.tier === 'immediate' ? 'Immédiat' :
                     rec.tier}
                  </div>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor(rec.priority)}`}>
                {rec.priority === 'high' ? 'Haute' :
                 rec.priority === 'medium' ? 'Moyenne' : 'Basse'} priorité
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm text-gray-900">
                <strong>Action:</strong> {rec.action}
              </div>
              <div className="text-sm text-gray-700">
                <strong>Raison:</strong> {rec.reasoning}
              </div>
              {rec.savings_potential && (
                <div className="text-sm text-gray-600">
                  <strong>Économies:</strong> {rec.savings_potential}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Cost Analysis */}
      {cost_analysis && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h4 className="font-medium text-blue-900 mb-3">Analyse des coûts</h4>
          <div className="grid grid-cols-3 gap-3 text-sm">
            {['safe', 'standard', 'fast'].map(tier => (
              <div key={tier} className="text-center">
                <div className="text-blue-700 capitalize font-medium">
                  {tier === 'safe' ? 'Économique' : tier === 'standard' ? 'Standard' : 'Rapide'}
                </div>
                <div className="text-blue-800">
                  {cost_analysis[tier]?.usd ? `$${cost_analysis[tier].usd.toFixed(2)}` : '---'}
                </div>
                <div className="text-blue-600 text-xs">
                  {cost_analysis[tier]?.gwei ? `${cost_analysis[tier].gwei.toFixed(3)} gwei` : '---'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Specific Advice */}
      {specific_advice && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="font-medium text-amber-900 mb-2 flex items-center gap-2">
            💡 Conseil spécifique
          </h4>
          <p className="text-amber-800 text-sm">{specific_advice}</p>
        </div>
      )}

      {/* Market Context */}
      {market_context?.best_time_estimate && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <div className="text-sm text-gray-600">Meilleur moment estimé</div>
            <div className="font-semibold text-gray-900 text-lg">
              {market_context.best_time_estimate}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionRecommendations;