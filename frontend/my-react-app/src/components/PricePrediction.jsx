import React from 'react';
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardHeader, CardContent, Badge, LoadingSpinner } from './UIComponents';
import { usePricePrediction } from '../hooks/useGasData';

const PricePrediction = () => {
  const { predictionData, loading } = usePricePrediction();

  if (loading) return <LoadingSpinner />;

  const predictions = [
    { label: '1 Hour', data: predictionData?.nextHour, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: '6 Hours', data: predictionData?.next6Hours, color: 'text-green-600', bgColor: 'bg-green-50' },
    { label: '24 Hours', data: predictionData?.next24Hours, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    { label: '1 Week', data: predictionData?.nextWeek, color: 'text-orange-600', bgColor: 'bg-orange-50' }
  ];

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp size={16} className="text-green-500" />;
      case 'down': return <TrendingDown size={16} className="text-red-500" />;
      default: return <Minus size={16} className="text-gray-500" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Activity size={20} className="text-purple-600" />
              AI Predictions
            </h3>
            <p className="text-sm text-gray-500 mt-1">Machine learning forecasting</p>
          </div>
          <Badge variant="info">
            Model v{predictionData?.modelVersion}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {predictions.map((pred, index) => (
            <div key={index} className={`p-4 rounded-xl ${pred.bgColor} border border-gray-100`}>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-700">{pred.label}</p>
                  <p className={`text-xl font-bold ${pred.color}`}>
                    {pred.data?.price?.toFixed(1)} gwei
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Range: {predictionData?.confidence_intervals?.[pred.label.toLowerCase().replace(' ', '')]?.lower?.toFixed(1)} - {predictionData?.confidence_intervals?.[pred.label.toLowerCase().replace(' ', '')]?.upper?.toFixed(1)}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 mb-2">
                    {getTrendIcon(pred.data?.trend)}
                    <span className="text-xs text-gray-500 capitalize">{pred.data?.trend}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-500 h-1.5 rounded-full" 
                        style={{ width: `${pred.data?.confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{(pred.data?.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Accuracy: {(pred.data?.accuracy * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
            </div>
          ))}
          
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-700">Model Information</h4>
              <Badge variant="success" size="sm">Active</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Training Data</p>
                <p className="font-medium">{predictionData?.dataPoints?.toLocaleString()} points</p>
              </div>
              <div>
                <p className="text-gray-500">Last Updated</p>
                <p className="font-medium">{new Date(predictionData?.lastTrained).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Prediction Factors</h4>
            <div className="space-y-1">
              {predictionData?.factors?.map((factor, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{factor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PricePrediction;