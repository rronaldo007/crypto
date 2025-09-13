import React, { useState } from 'react';
import { BarChart3, Activity, PieChart as PieChartIcon, Shield, Server, Wallet, Bell, MessageSquare } from 'lucide-react';
import Header from './Header';
import GasChart from './GasChart';
import PricePrediction from './PricePrediction';
import AlertsPanel from './AlertsPanel';
import { useCurrentGasPrice } from '../hooks/useGasData';

// Network Overview Component
const NetworkOverview = () => {
  const { gasData, loading } = useCurrentGasPrice();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded mb-4"></div>
            <div className="h-8 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Current Gas Price",
      value: `${gasData?.price} gwei`,
      change: gasData?.changePercent,
      color: "blue",
      subtitle: "Standard priority"
    },
    {
      title: "Fast Track",
      value: `${gasData?.fast} gwei`,
      color: "green",
      subtitle: "~30s confirmation"
    },
    {
      title: "Network Usage",
      value: `${(gasData?.utilizationRate * 100).toFixed(0)}%`,
      color: "purple",
      subtitle: `${(gasData?.gasUsed / 1e6).toFixed(1)}M gas used`
    },
    {
      title: "Pending Transactions",
      value: gasData?.pendingTransactions?.toLocaleString(),
      color: "orange",
      subtitle: `${gasData?.medianWaitTime}s avg wait`
    },
    {
      title: "Base Fee",
      value: `${gasData?.baseFee} gwei`,
      color: "indigo",
      subtitle: `Next: ${gasData?.nextBlockBaseFee} gwei`
    },
    {
      title: "Block Time",
      value: `${gasData?.blockTime}s`,
      color: "red",
      subtitle: `Block #${gasData?.blockNumber?.toLocaleString()}`
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, change, color = "blue", subtitle }) => {
  const colors = {
    blue: "from-blue-600 to-blue-700",
    green: "from-green-600 to-green-700",
    purple: "from-purple-600 to-purple-700",
    orange: "from-orange-600 to-orange-700",
    red: "from-red-600 to-red-700",
    indigo: "from-indigo-600 to-indigo-700"
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-200">
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-gray-600 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
            {change !== undefined && (
              <div className="flex items-center gap-1">
                <span className={`text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-r ${colors[color]} text-white shadow-lg`}>
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Multi-Chain Quick Overview
const MultiChainOverview = () => {
  const chains = [
    { name: 'Ethereum', price: '28.5', change: 8.76, color: '#627EEA' },
    { name: 'Polygon', price: '0.001', change: -2.1, color: '#8247E5' },
    { name: 'Arbitrum', price: '0.12', change: 3.2, color: '#28A0F0' },
    { name: 'Optimism', price: '0.08', change: -1.8, color: '#FF0420' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Multi-Chain Overview</h3>
      <div className="space-y-3">
        {chains.map((chain, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: chain.color }}
              ></div>
              <span className="font-medium text-gray-900">{chain.name}</span>
            </div>
            <div className="text-right">
              <p className="font-semibold text-gray-900">{chain.price} gwei</p>
              <p className={`text-sm ${chain.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {chain.change >= 0 ? '+' : ''}{chain.change.toFixed(1)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Recommendations Component
const RecommendationsCard = () => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Smart Recommendation</h3>
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-4 rounded-xl border-2 bg-yellow-50 border-yellow-200">
          <div className="p-2 rounded-lg bg-yellow-500 text-white">
            <div className="w-6 h-6"></div>
          </div>
          <div>
            <p className="font-bold text-lg capitalize text-yellow-800">Wait</p>
            <p className="text-sm text-yellow-700">Low Priority</p>
          </div>
        </div>
        
        <p className="text-gray-700 leading-relaxed">
          Gas prices are expected to decrease by 15% in the next 2-4 hours based on network activity patterns.
        </p>
        
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm text-gray-500">Potential Savings</p>
            <p className="text-lg font-semibold text-green-600">$4.20</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Optimal Time</p>
            <p className="text-sm font-medium text-gray-700">02:00 - 06:00 UTC</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  const [activeSection, setActiveSection] = useState('overview');

  const navigationSections = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'analytics', label: 'Analytics', icon: Activity },
    { id: 'defi', label: 'DeFi Metrics', icon: PieChartIcon },
    { id: 'mev', label: 'MEV Insights', icon: Shield },
    { id: 'validators', label: 'Validators', icon: Server },
    { id: 'portfolio', label: 'Portfolio', icon: Wallet },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'news', label: 'News', icon: MessageSquare }
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-8">
            <NetworkOverview />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GasChart />
              </div>
              <div className="space-y-6">
                <PricePrediction />
                <MultiChainOverview />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecommendationsCard />
              <MultiChainOverview />
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-6">
            <GasChart />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PricePrediction />
              <RecommendationsCard />
            </div>
          </div>
        );
      case 'alerts':
        return <AlertsPanel />;
      default:
        return (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {navigationSections.find(s => s.id === activeSection)?.label} Dashboard
            </h3>
            <p className="text-gray-600">This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-screen">
          <nav className="p-4">
            <div className="space-y-1">
              {navigationSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-xl transition-colors ${
                    activeSection === section.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <section.icon size={18} />
                  <span className="font-medium">{section.label}</span>
                </button>
              ))}
            </div>
          </nav>
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Section Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 capitalize">
                {activeSection} Dashboard
              </h2>
              <p className="text-gray-600 mt-1">
                {activeSection === 'overview' && 'Complete blockchain network monitoring and analytics'}
                {activeSection === 'analytics' && 'Advanced price analysis and predictions'}
                {activeSection === 'alerts' && 'Smart notification and alert management'}
                {!['overview', 'analytics', 'alerts'].includes(activeSection) && 'Comprehensive blockchain data and insights'}
              </p>
            </div>
            
            {/* Mobile Navigation Dropdown */}
            <div className="lg:hidden mb-6">
              <select
                value={activeSection}
                onChange={(e) => setActiveSection(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {navigationSections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.label}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Section Content */}
            {renderSection()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;