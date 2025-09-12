import React from 'react';
import { useMultiChainData } from '../hooks/useGasData.jsx';
import { formatPrice, calculateSavings } from '../lib/api.jsx';

const MultiChainDashboard = () => {
  const { data, loading, error } = useMultiChainData();

  // Safely extract chain data with proper validation
  let chainData = [];
  if (data && data.chains && Array.isArray(data.chains)) {
    chainData = data.chains;
  }

  console.log('MultiChain Debug:', { data, chainData, isArray: Array.isArray(chainData) });

  const getChainColor = (chainName) => {
    const colors = {
      'Ethereum': 'bg-blue-500',
      'Polygon': 'bg-purple-500',
      'BSC': 'bg-yellow-500',
      'Arbitrum': 'bg-cyan-500',
      'Optimism': 'bg-red-500',
      'Avalanche': 'bg-red-600'
    };
    return colors[chainName] || 'bg-gray-500';
  };

  const formatGasPrice = (gasPrice) => {
    if (gasPrice === null || gasPrice === undefined || isNaN(gasPrice)) {
      return '0 gwei';
    }
    const numGas = Number(gasPrice);
    if (numGas < 1) {
      return `${(numGas * 1000).toFixed(0)} mGwei`;
    }
    return `${numGas.toFixed(3)} gwei`;
  };

  const formatCost = (cost) => {
    if (cost === null || cost === undefined || isNaN(cost)) {
      return '$0.00';
    }
    return `$${Number(cost).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 rounded-lg">
            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Multi-Chain Comparison</h3>
            <p className="text-sm text-gray-500">Comparaison des frais entre blockchains</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Multi-Chain Comparison</h3>
          <p className="text-sm text-gray-500">
            {chainData.length > 0 
              ? `Comparaison de ${chainData.length} blockchains`
              : 'Comparaison des frais entre blockchains'
            }
          </p>
        </div>
      </div>

      {/* Chain comparison cards */}
      {chainData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {chainData.map((chain, index) => {
            // Safely calculate savings
            const referenceCost = chainData[0]?.cost || 0;
            const currentCost = chain.cost || 0;
            const savings = referenceCost > currentCost ? referenceCost - currentCost : 0;
            const savingsPercent = referenceCost > 0 ? ((savings / referenceCost) * 100).toFixed(1) : 0;
            
            return (
              <div key={`${chain.name}-${index}`} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${getChainColor(chain.name)}`}></div>
                    <span className="font-medium text-gray-900">{chain.name || 'Unknown'}</span>
                  </div>
                  <span className="text-xs text-gray-500">{chain.symbol || 'N/A'}</span>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Gaz:</span>
                    <span className="text-sm font-medium">{formatGasPrice(chain.gas)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Coût:</span>
                    <span className="text-sm font-medium">{formatCost(chain.cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Temps:</span>
                    <span className="text-sm font-medium">{chain.time || 0}s</span>
                  </div>
                </div>

                {index > 0 && savings > 0 && (
                  <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                    Économies: {formatCost(savings)} ({savingsPercent}%)
                  </div>
                )}

                {index === 0 && (
                  <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    Référence
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <div className="w-12 h-12 mx-auto mb-4 opacity-50">
            <svg fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-lg mb-2">Données multi-chaînes disponibles une fois le backend connecté</p>
          <p className="text-sm">Comparez les frais entre Ethereum, Polygon, BSC et autres blockchains</p>
        </div>
      )}

      {/* Summary */}
      {chainData.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-gray-900">{chainData.length}</div>
              <div className="text-sm text-gray-500">Blockchains</div>
            </div>
            <div>
              <div className="text-lg font-bold text-green-600">
                {formatCost(Math.min(...chainData.map(c => c.cost || 0)))}
              </div>
              <div className="text-sm text-gray-500">Prix min</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-600">
                {formatCost(Math.max(...chainData.map(c => c.cost || 0)))}
              </div>
              <div className="text-sm text-gray-500">Prix max</div>
            </div>
            <div>
              <div className="text-lg font-bold text-blue-600">
                {Math.min(...chainData.map(c => c.time || 0))}s
              </div>
              <div className="text-sm text-gray-500">Temps min</div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Données mises à jour en temps réel</span>
          <span>Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}</span>
        </div>
      </div>
    </div>
  );
};

export default MultiChainDashboard;