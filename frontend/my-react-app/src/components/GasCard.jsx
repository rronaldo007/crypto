import React from 'react';

const GasCard = ({ type, gasPrice, loading, error }) => {
  // Configuration for different gas tiers
  const config = {
    safe: {
      title: 'Économique',
      subtitle: 'Moins cher, plus lent',
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      icon: '🐢',
      timeEstimate: '3-5 min'
    },
    standard: {
      title: 'Standard',
      subtitle: 'Équilibré',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      icon: '⚡',
      timeEstimate: '1-2 min'
    },
    fast: {
      title: 'Rapide',
      subtitle: 'Plus cher, plus rapide',
      color: 'from-orange-500 to-red-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      icon: '🚀',
      timeEstimate: '30-60 sec'
    }
  };

  const cardConfig = config[type] || config.standard;

  // Format gas price
  const formatGasPrice = (price) => {
    if (!price || price === 0) return '0.000';
    return price.toFixed(3);
  };

  // Calculate transaction cost (21,000 gas limit × gas price × ETH price)
  const calculateCost = (gasPriceGwei) => {
    if (!gasPriceGwei) return 0;
    const gasPriceEth = gasPriceGwei * 0.000000001;
    const costEth = gasPriceEth * 21000;
    const costUsd = costEth * 2500; // Assume $2500 ETH
    return costUsd;
  };

  const transactionCost = calculateCost(gasPrice);

  if (loading) {
    return (
      <div className="group relative">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/30 p-6 animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="h-6 bg-gray-200 rounded w-24"></div>
            <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
          </div>
          <div className="space-y-3">
            <div className="h-8 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="group relative">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-red-200 p-6">
          <div className="text-center">
            <div className="text-red-500 text-2xl mb-2">⚠️</div>
            <div className="text-red-600 font-medium">Erreur</div>
            <div className="text-red-500 text-sm">Impossible de charger les données</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative transform hover:scale-105 transition-all duration-300">
      {/* Gradient header */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${cardConfig.color} rounded-t-2xl`}></div>
      
      {/* Main card */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/30 overflow-hidden hover:shadow-2xl transition-all duration-300">
        {/* Header */}
        <div className={`${cardConfig.bgColor} px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`font-bold text-lg ${cardConfig.textColor}`}>
                {cardConfig.title}
              </h3>
              <p className="text-gray-600 text-sm">{cardConfig.subtitle}</p>
            </div>
            <div className="text-2xl">{cardConfig.icon}</div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Gas Price */}
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">
                {formatGasPrice(gasPrice)}
              </span>
              <span className="text-gray-600 text-sm">gwei</span>
            </div>
            {gasPrice && gasPrice < 1 && (
              <div className="text-xs text-gray-500 mt-1">
                ({Math.round(gasPrice * 1000)} mGwei)
              </div>
            )}
          </div>

          {/* Transaction Cost */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">Coût transaction:</span>
              <span className="font-semibold text-gray-900">
                ${transactionCost.toFixed(2)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">Temps estimé:</span>
              <span className="font-semibold text-gray-900">
                {cardConfig.timeEstimate}
              </span>
            </div>
          </div>

          {/* Gas Level Indicator */}
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Niveau réseau:</span>
              <div className="flex items-center gap-1">
                {gasPrice && gasPrice < 0.15 ? (
                  <>
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-green-600">Faible</span>
                  </>
                ) : gasPrice && gasPrice < 0.25 ? (
                  <>
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-xs text-yellow-600">Moyen</span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                    <span className="text-xs text-red-600">Élevé</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hover overlay effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none"></div>
      </div>
    </div>
  );
};

export default GasCard;