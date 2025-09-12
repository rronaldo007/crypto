import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import AuthPage from './components/AuthPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Dashboard from './components/Dashboard.jsx';
import MultiChainDashboard from './components/MultiChainDashboard.jsx';
import { BarChart3, Globe, Loader } from 'lucide-react';

const AppContent = () => {
  const { user, loading, initialized } = useAuth();
  const [activeView, setActiveView] = useState('ethereum');

  // Show loading screen while initializing
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Loader className="w-8 h-8 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Gas Tracker</h2>
          <p className="text-blue-100">Initialisation de votre session...</p>
        </div>
      </div>
    );
  }

  // Show authentication page if not logged in
  if (!user) {
    return <AuthPage onSuccess={() => window.location.reload()} />;
  }

  // Main authenticated application
  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg p-1 shadow-sm border border-gray-200">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveView('ethereum')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'ethereum'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Ethereum Analysis
            </button>
            <button
              onClick={() => setActiveView('multichain')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'multichain'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Globe className="w-4 h-4 mr-2" />
              Multi-Chain
            </button>
          </div>
        </div>

        {/* Main Content */}
        {activeView === 'ethereum' ? (
          <Dashboard activeView={activeView} />
        ) : (
          <MultiChainDashboard />
        )}
      </div>
    </ProtectedRoute>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;