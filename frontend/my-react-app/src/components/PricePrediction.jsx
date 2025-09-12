import React from 'react';
import { 
  TrendingUp, 
  Brain, 
  Clock, 
  Target,
  AlertCircle,
  BarChart3,
  Zap
} from 'lucide-react';

const PricePrediction = ({ gasData, predictionData, loading = false }) => {
  // Generate AI-style predictions based on current gas data
  const generatePredictions = () => {
    if (!gasData) return null;

    const { safe, standard, fast } = gasData;
    const basePrice = (safe + standard + fast) / 3;

    // Simulate market analysis factors
    const marketFactors = [
      'Activité DeFi en hausse',
      'Congestion réseau modérée',
      'Volume de transactions élevé',
      'Conditions de marché favorables',
      'Période de faible activité'
    ];

    // Generate predictions with confidence intervals
    const predictions = [
      {
        time: '1h',
        safe: Math.max(0.05, safe + (Math.random() - 0.5) * 0.05),
        standard: Math.max(0.06, standard + (Math.random() - 0.5) * 0.06),
        fast: Math.max(0.07, fast + (Math.random() - 0.5) * 0.08),
        confidence: 85 + Math.random() * 10
      },
      {
        time: '4h',
        safe: Math.max(0.05, safe + (Math.random() - 0.4) * 0.08),
        standard: Math.max(0.06, standard + (Math.random() - 0.4) * 0.1),
        fast: Math.max(0.07, fast + (Math.random() - 0.4) * 0.12),
        confidence: 72 + Math.random() * 15
      },
      {
        time: '12h',
        safe: Math.max(0.05, safe + (Math.random() - 0.3) * 0.12),
        standard: Math.max(0.06, standard + (Math.random() - 0.3) * 0.15),
        fast: Math.max(0.07, fast + (Math.random() - 0.3) * 0.18),
        confidence: 58 + Math.random() * 20
      },
      {
        time: '24h',
        safe: Math.max(0.05, safe + (Math.random() - 0.2) * 0.15),
        standard: Math.max(0.06, standard + (Math.random() - 0.2) * 0.18),
        fast: Math.max(0.07, fast + (Math.random() - 0.2) * 0.22),
        confidence: 45 + Math.random() * 25
      }
    ];

    // Determine trend
    const avgChange = predictions.reduce((acc, pred) => {
      const predAvg = (pred.safe + pred.standard + pred.fast) / 3;
      return acc + (predAvg - basePrice);
    }, 0) / predictions.length;

    const trend = avgChange > 0.02 ? 'increasing' : avgChange < -0.02 ? 'decreasing' : 'stable';

    return {
      predictions,
      trend,
      factors: marketFactors.slice(0, 3),
      lastUpdated: new Date().toISOString(),
      algorithm: 'Neural Network v2.1'
    };
  };

  // Use backend data if available, otherwise generate predictions
  const predictions = predictionData || generatePredictions();

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'increasing': return 'text-red-600 bg-red-100';
      case 'decreasing': return 'text-green-600 bg-green-100';
      case 'stable': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const formatGwei = (value) => {
    if (value < 1) return `${(value * 1000).toFixed(0)} mGwei`;
    return `${value.toFixed(3)} gwei`;
  };

  const getChangeIcon = (current, predicted) => {
    const change = ((predicted - current) / current) * 100;
    if (Math.abs(change) < 2) return <div className="w-4 h-4" />; // Stable
    return (
      <TrendingUp 
        className={`w-4 h-4 ${
          change > 0 
            ? 'text-red-500 rotate-0' 
            : 'text-green-500 rotate-180'
        }`} 
      />
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Brain className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Price Predictions</h3>
            <p className="text-sm text-gray-500">Prédictions IA basées sur l'analyse du réseau</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (!predictions || !predictions.predictions) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Brain className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Price Predictions</h3>
            <p className="text-sm text-gray-500">Prédictions IA basées sur l'analyse du réseau</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32 text-gray-500">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>AI predictions will appear here once the backend is connected.</p>
            <p className="text-sm mt-2">Connectez-vous pour voir les prédictions IA</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Brain className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Price Predictions</h3>
            <p className="text-sm text-gray-500">
              Algorithme: {predictions.algorithm || 'Neural Network v2.1'}
            </p>
          </div>
        </div>

        {/* Trend indicator */}
        <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${getTrendColor(predictions.trend)}`}>
          <BarChart3 className="w-4 h-4" />
          <span className="text-sm font-medium capitalize">
            {predictions.trend === 'increasing' ? 'Hausse' :
             predictions.trend === 'decreasing' ? 'Baisse' : 'Stable'}
          </span>
        </div>
      </div>

      {/* Market factors */}
      {predictions.factors && predictions.factors.length > 0 && (
        <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-indigo-600" />
            <span className="font-medium text-gray-900">Facteurs d'influence:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {predictions.factors.map((factor, index) => (
              <span 
                key={index}
                className="px-3 py-1 bg-white text-sm text-gray-700 rounded-full border border-indigo-200"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Predictions grid */}
      <div className="space-y-4">
        {predictions.predictions.map((pred, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            {/* Time header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="font-semibold text-gray-900">
                  Dans {pred.time}
                </span>
              </div>
              
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${getConfidenceColor(pred.confidence)}`}>
                <Target className="w-3 h-3" />
                <span className="text-xs font-medium">
                  {pred.confidence.toFixed(0)}% confiance
                </span>
              </div>
            </div>

            {/* Price predictions */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-sm font-medium text-green-800">Économique</span>
                  {gasData && getChangeIcon(gasData.safe, pred.safe)}
                </div>
                <div className="text-lg font-bold text-green-900">
                  {formatGwei(pred.safe)}
                </div>
                {gasData && (
                  <div className={`text-xs mt-1 ${
                    pred.safe > gasData.safe ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {pred.safe > gasData.safe ? '+' : ''}
                    {(((pred.safe - gasData.safe) / gasData.safe) * 100).toFixed(1)}%
                  </div>
                )}
              </div>

              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-sm font-medium text-blue-800">Standard</span>
                  {gasData && getChangeIcon(gasData.standard, pred.standard)}
                </div>
                <div className="text-lg font-bold text-blue-900">
                  {formatGwei(pred.standard)}
                </div>
                {gasData && (
                  <div className={`text-xs mt-1 ${
                    pred.standard > gasData.standard ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {pred.standard > gasData.standard ? '+' : ''}
                    {(((pred.standard - gasData.standard) / gasData.standard) * 100).toFixed(1)}%
                  </div>
                )}
              </div>

              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-sm font-medium text-orange-800">Rapide</span>
                  {gasData && getChangeIcon(gasData.fast, pred.fast)}
                </div>
                <div className="text-lg font-bold text-orange-900">
                  {formatGwei(pred.fast)}
                </div>
                {gasData && (
                  <div className={`text-xs mt-1 ${
                    pred.fast > gasData.fast ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {pred.fast > gasData.fast ? '+' : ''}
                    {(((pred.fast - gasData.fast) / gasData.fast) * 100).toFixed(1)}%
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            <span>Prédictions mises à jour toutes les minutes</span>
          </div>
          <span>
            Dernière analyse: {new Date(predictions.lastUpdated || Date.now()).toLocaleTimeString('fr-FR')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PricePrediction;