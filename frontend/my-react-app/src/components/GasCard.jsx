import React from 'react';
import { Zap, Clock, TrendingUp, TrendingDown } from 'lucide-react';

// Utility functions for formatting
const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '$0.00';
  }
  const numAmount = Number(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount);
};

const formatGasPrice = (gasPrice) => {
  if (gasPrice === null || gasPrice === undefined || isNaN(gasPrice)) {
    return '0 gwei';
  }
  const numGas = Number(gasPrice);
  if (numGas < 1) {
    return `${(numGas * 1000).toFixed(0)} mGwei`;
  }
  return `${numGas.toFixed(1)} gwei`;
};

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '~0s';
  const numSeconds = Number(seconds);
  if (numSeconds < 60) return `~${Math.round(numSeconds)}s`;
  const minutes = Math.round(numSeconds / 60);
  return `~${minutes}m`;
};

const GasCard = ({ 
  type = 'standard', 
  gasPrice = 0, 
  usdCost = 0, 
  timeEstimate = 60, 
  trend = 'stable',
  className = '' 
}) => {
  // Define card configurations
  const cardConfigs = {
    safe: {
      title: 'Économique',
      subtitle: 'Safe',
      color: 'from-green-500 to-emerald-600',
      borderColor: 'border-green-200',
      bgColor: 'bg-green-50',
      textColor: 'text-green-800',
      icon: Clock,
      description: 'Moins cher, plus lent'
    },
    standard: {
      title: 'Standard',
      subtitle: 'Standard',
      color: 'from-blue-500 to-indigo-600',
      borderColor: 'border-blue-200',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-800',
      icon: Zap,
      description: 'Équilibré'
    },
    fast: {
      title: 'Rapide',
      subtitle: 'Fast',
      color: 'from-orange-500 to-red-600',
      borderColor: 'border-orange-200',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-800',
      icon: Zap,
      description: 'Plus cher, plus rapide'
    }
  };

  const config = cardConfigs[type] || cardConfigs.standard;
  const IconComponent = config.icon;

  // Calculate transaction cost (assuming standard transaction of 21,000 gas)
  const calculateTransactionCost = (gasPriceGwei) => {
    const gasLimit = 21000; // Standard ETH transfer
    const costInEth = (gasPriceGwei * gasLimit) / 1e9;
    const ethPriceUsd = 2500; // Approximate ETH price
    return costInEth * ethPriceUsd;
  };

  const transactionCost = usdCost || calculateTransactionCost(gasPrice);

  // Determine trend icon and color
  const getTrendIcon = () => {
    if (trend === 'increasing') return <TrendingUp className="w-4 h-4 text-red-500" />;
    if (trend === 'decreasing') return <TrendingDown className="w-4 h-4 text-green-500" />;
    return null;
  };

  return (
    <div className={`
      relative overflow-hidden rounded-xl border-2 ${config.borderColor} 
      bg-white shadow-lg hover:shadow-xl transition-all duration-300 
      transform hover:-translate-y-1 ${className}
    `}>
      {/* Gradient header */}
      <div className={`h-2 bg-gradient-to-r ${config.color}`}></div>
      
      {/* Card content */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${config.bgColor}`}>
              <IconComponent className={`w-5 h-5 ${config.textColor}`} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">{config.title}</h3>
              <p className="text-sm text-gray-500">{config.description}</p>
            </div>
          </div>
          {getTrendIcon()}
        </div>

        {/* Gas price display */}
        <div className="mb-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">
              {formatGasPrice(gasPrice)}
            </span>
            {gasPrice < 1 && gasPrice > 0 && (
              <span className="text-sm text-gray-500">
                ({gasPrice.toFixed(3)} gwei)
              </span>
            )}
          </div>
        </div>

        {/* Transaction details */}
        <div className="space-y-3">
          {/* Cost */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Coût de transaction:</span>
            <span className="font-semibold text-gray-900">
              {formatCurrency(transactionCost)}
            </span>
          </div>

          {/* Time estimate */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Temps estimé:</span>
            <span className="font-semibold text-gray-900">
              {formatTime(timeEstimate)}
            </span>
          </div>

          {/* Gas price in gwei for small values */}
          {gasPrice < 1 && gasPrice > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Prix exact:</span>
              <span className="font-mono text-sm text-gray-700">
                {gasPrice.toFixed(6)} gwei
              </span>
            </div>
          )}
        </div>

        {/* Status indicator */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Status réseau</span>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                type === 'safe' ? 'bg-green-400' : 
                type === 'standard' ? 'bg-blue-400' : 'bg-orange-400'
              }`}></div>
              <span className="text-xs text-gray-600 capitalize">{config.subtitle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 hover:opacity-20 transition-opacity duration-300 transform -skew-x-12"></div>
    </div>
  );
};

export default GasCard;