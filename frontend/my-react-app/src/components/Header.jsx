import React, { useState, useContext } from 'react';
import { ChevronDown, Bell, User, Settings, LogOut, Fuel, Zap, Gauge, Clock, Database, Mail, CreditCard, Code } from 'lucide-react';
import { Badge, Button, Tooltip } from './UIComponents';
import { AppContext } from '../contexts/AuthContext';
import { useCurrentGasPrice } from '../hooks/useGasData';

const Header = () => {
  const { user, logout } = useContext(AppContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const { gasData } = useCurrentGasPrice();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-sm bg-white/95">
      <div className="px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                <Fuel className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  GasTracker Pro
                </h1>
                <p className="text-xs text-gray-500">Advanced blockchain analytics</p>
              </div>
            </div>
            
            {gasData && (
              <div className="hidden md:flex items-center gap-4 ml-8">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
                  <Zap size={16} className="text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">{gasData.price} gwei</span>
                  <span className={`text-xs ${gasData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {gasData.change >= 0 ? '+' : ''}{gasData.changePercent.toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg">
                  <Gauge size={16} className="text-green-600" />
                  <span className="text-sm font-medium text-green-900">
                    {(gasData.utilizationRate * 100).toFixed(0)}% util
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-lg">
                  <Clock size={16} className="text-purple-600" />
                  <span className="text-sm font-medium text-purple-900">
                    {gasData.medianWaitTime}s
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  Block #{gasData.blockNumber?.toLocaleString()}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <Tooltip content="API Usage: 2.8k/100k requests today">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Database size={16} className="text-gray-600" />
                <div className="w-16 bg-gray-200 rounded-full h-1.5">
                  <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '2.8%' }}></div>
                </div>
              </div>
            </Tooltip>
            
            <Button variant="ghost" size="sm" icon={Bell}>
              <span className="relative">
                Alerts
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full animate-pulse"></span>
              </span>
            </Button>
            
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-semibold">
                  {user?.avatar}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.plan} Plan</p>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
              </button>
              
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-200 py-2">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                    <div className="mt-2">
                      <Badge variant="success" size="sm">{user?.subscription?.status}</Badge>
                    </div>
                  </div>
                  <div className="px-4 py-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">API Usage Today</span>
                      <span className="font-medium">{user?.apiUsage?.requestsToday?.toLocaleString()}</span>
                    </div>
                    <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(user?.apiUsage?.requestsToday / user?.apiUsage?.limit) * 100}%` }}></div>
                    </div>
                  </div>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                    <User size={16} />
                    Profile Settings
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                    <Settings size={16} />
                    Preferences
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                    <CreditCard size={16} />
                    Billing & Usage
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                    <Code size={16} />
                    API Documentation
                  </button>
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <button
                      onClick={() => {
                        logout();
                        setShowDropdown(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-red-600"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;