import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BarChart3, TrendingUp, Clock } from 'lucide-react';

const GasChart = ({ data, loading = false, timeframe = '24h' }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);

  // Process the real backend data format
  const processChartData = (history) => {
    if (!history || !Array.isArray(history)) return [];
    
    return history.map(item => {
      // Convert Unix timestamp to readable time
      const date = new Date(item.timestamp * 1000);
      const time = date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: false 
      });
      
      return {
        time,
        safe: Number(item.safe.toFixed(3)),
        standard: Number(item.standard.toFixed(3)),
        fast: Number(item.fast.toFixed(3)),
        timestamp: item.timestamp
      };
    }).sort((a, b) => a.timestamp - b.timestamp); // Sort by timestamp
  };

  const chartData = processChartData(data?.history);

  // Calculate statistics
  const calculateStats = (data) => {
    if (!data || data.length === 0) return null;
    
    const latest = data[data.length - 1];
    const previous = data[data.length - 24] || data[0]; // 24 hours ago or first available
    
    const safeChange = ((latest.safe - previous.safe) / previous.safe * 100);
    const standardChange = ((latest.standard - previous.standard) / previous.standard * 100);
    const fastChange = ((latest.fast - previous.fast) / previous.fast * 100);
    
    return {
      latest,
      changes: {
        safe: safeChange,
        standard: standardChange,
        fast: fastChange
      }
    };
  };

  const stats = calculateStats(chartData);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-gray-600 text-sm mb-2">{`Heure: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm font-medium" style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value.toFixed(3)} gwei`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Historique des prix</h3>
            <p className="text-sm text-gray-500">Évolution des prix du gaz sur 24h</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Historique des prix</h3>
            <p className="text-sm text-gray-500">Évolution des prix du gaz sur 24h</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Graphique des prix disponible une fois le backend connecté</p>
            <p className="text-sm mt-2">Connectez-vous pour voir les données en temps réel</p>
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
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Historique des prix</h3>
            <p className="text-sm text-gray-500">{chartData.length} points de données sur 24h</p>
          </div>
        </div>

        {/* Timeframe selector */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          {['24h', '7j', '30j'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedTimeframe(period)}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                selectedTimeframe === period
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Safe</p>
            <p className="text-lg font-bold text-gray-900">
              {stats.latest.safe.toFixed(3)} gwei
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 ${
              stats.changes.safe >= 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              <TrendingUp className={`w-3 h-3 ${stats.changes.safe < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(stats.changes.safe).toFixed(1)}%
            </p>
          </div>

          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Standard</p>
            <p className="text-lg font-bold text-gray-900">
              {stats.latest.standard.toFixed(3)} gwei
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 ${
              stats.changes.standard >= 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              <TrendingUp className={`w-3 h-3 ${stats.changes.standard < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(stats.changes.standard).toFixed(1)}%
            </p>
          </div>

          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-sm text-gray-600">Fast</p>
            <p className="text-lg font-bold text-gray-900">
              {stats.latest.fast.toFixed(3)} gwei
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 ${
              stats.changes.fast >= 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              <TrendingUp className={`w-3 h-3 ${stats.changes.fast < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(stats.changes.fast).toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280"
              fontSize={12}
              interval="preserveStartEnd"
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(value) => `${value.toFixed(2)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="safe" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 3 }}
              name="Safe"
              activeDot={{ r: 5, stroke: '#10b981', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="standard" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
              name="Standard"
              activeDot={{ r: 5, stroke: '#3b82f6', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="fast" 
              stroke="#f59e0b" 
              strokeWidth={2}
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
              name="Fast"
              activeDot={{ r: 5, stroke: '#f59e0b', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Footer info */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Données en temps réel • Mis à jour toutes les 30 secondes</span>
          <span>Période: 24 heures • {chartData.length} points</span>
        </div>
      </div>
    </div>
  );
};

export default GasChart;