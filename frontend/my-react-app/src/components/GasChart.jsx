import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ComposedChart } from 'recharts';
import { BarChart3, TrendingUp, Activity, Eye, EyeOff } from 'lucide-react';
import { Card, CardHeader, CardContent, Button, Tooltip as UITooltip } from './UIComponents';
import { useGasHistory } from '../hooks/useGasData';

const GasChart = () => {
  const [timeRange, setTimeRange] = useState(24);
  const [chartType, setChartType] = useState('area');
  const [overlays, setOverlays] = useState(['volume']);
  const [showPredictions, setShowPredictions] = useState(false);
  const { historyData, loading } = useGasHistory(timeRange);

  if (loading) {
    return (
      <Card className="col-span-full">
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-600 border-t-transparent"></div>
        </div>
      </Card>
    );
  }

  const formatData = historyData?.map((item, index) => ({
    time: new Date(item.timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false
    }),
    price: item.price,
    volume: item.volume,
    transactions: item.transactions,
    baseFee: item.baseFee,
    priorityFee: item.priorityFee,
    gasUsed: item.gasUsed / 1e6,
    pendingTx: item.pendingTx / 1000,
    utilization: item.networkUtilization * 100,
    mevReward: item.mevReward,
    burntEth: item.burntEth,
    newAddresses: item.newAddresses / 1000
  }));

  const timeRanges = [
    { label: '1H', value: 1 },
    { label: '6H', value: 6 },
    { label: '12H', value: 12 },
    { label: '24H', value: 24 },
    { label: '7D', value: 168 },
    { label: '30D', value: 720 }
  ];

  const chartTypes = [
    { label: 'Area', value: 'area', icon: BarChart3 },
    { label: 'Line', value: 'line', icon: TrendingUp },
    { label: 'Bar', value: 'bar', icon: BarChart3 },
    { label: 'Combined', value: 'combined', icon: Activity }
  ];

  const overlayOptions = [
    { label: 'Volume', value: 'volume', color: '#10B981' },
    { label: 'Transactions', value: 'transactions', color: '#F59E0B' },
    { label: 'Gas Used', value: 'gasUsed', color: '#8B5CF6' },
    { label: 'MEV Rewards', value: 'mevReward', color: '#EF4444' },
    { label: 'Burnt ETH', value: 'burntEth', color: '#6366F1' }
  ];

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <BarChart3 size={20} />
              Advanced Gas Analytics
            </h3>
            <p className="text-sm text-gray-500 mt-1">Real-time price movements, network metrics, and predictions</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <div className="flex bg-gray-100 rounded-lg p-1">
              {timeRanges.map(range => (
                <button
                  key={range.value}
                  onClick={() => setTimeRange(range.value)}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                    timeRange === range.value 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
            
            <div className="flex bg-gray-100 rounded-lg p-1">
              {chartTypes.map(type => (
                <UITooltip key={type.value} content={type.label}>
                  <button
                    onClick={() => setChartType(type.value)}
                    className={`p-2 rounded transition-all ${
                      chartType === type.value 
                        ? 'bg-white text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <type.icon size={16} />
                  </button>
                </UITooltip>
              ))}
            </div>
            
            <Button
              variant={showPredictions ? "primary" : "secondary"}
              size="sm"
              onClick={() => setShowPredictions(!showPredictions)}
              icon={TrendingUp}
            >
              Predictions
            </Button>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-sm font-medium text-gray-700 mr-2">Overlays:</span>
          {overlayOptions.map(overlay => (
            <button
              key={overlay.value}
              onClick={() => {
                setOverlays(prev => 
                  prev.includes(overlay.value)
                    ? prev.filter(o => o !== overlay.value)
                    : [...prev, overlay.value]
                );
              }}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                overlays.includes(overlay.value)
                  ? 'text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={overlays.includes(overlay.value) ? { backgroundColor: overlay.color } : {}}
            >
              {overlay.label}
            </button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent>
        <ResponsiveContainer width="100%" height={500}>
          {chartType === 'area' ? (
            <AreaChart data={formatData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
                {overlayOptions.map(overlay => (
                  <linearGradient key={overlay.value} id={`color${overlay.value}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={overlay.color} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={overlay.color} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="time" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6B7280' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6B7280' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                fillOpacity={1} 
                fill="url(#colorPrice)"
                strokeWidth={3}
                name="Gas Price (gwei)"
              />
            </AreaChart>
          ) : chartType === 'combined' ? (
            <ComposedChart data={formatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                fillOpacity={0.3} 
                fill="#3B82F6"
                strokeWidth={2}
                name="Gas Price (gwei)"
              />
              {overlays.includes('volume') && (
                <Bar
                  yAxisId="right"
                  dataKey="volume"
                  fill="#10B981"
                  fillOpacity={0.6}
                  name="Volume"
                />
              )}
            </ComposedChart>
          ) : (
            <LineChart data={formatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2, fill: 'white' }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {formatData?.length ? Math.max(...formatData.map(d => d.price)).toFixed(1) : '0'}
            </p>
            <p className="text-sm text-gray-500">Peak (gwei)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {formatData?.length ? Math.min(...formatData.map(d => d.price)).toFixed(1) : '0'}
            </p>
            <p className="text-sm text-gray-500">Low (gwei)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {formatData?.length ? (formatData.reduce((sum, d) => sum + d.price, 0) / formatData.length).toFixed(1) : '0'}
            </p>
            <p className="text-sm text-gray-500">Average (gwei)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">
              {formatData?.length ? (formatData.reduce((sum, d) => sum + d.volume, 0) / 1000).toFixed(0) : '0'}k
            </p>
            <p className="text-sm text-gray-500">Total Volume</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GasChart;