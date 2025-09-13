import React, { useContext } from 'react';
import { Fuel } from 'lucide-react';
import { AuthProvider, AppContext } from './contexts/AuthContext';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import { LoadingSpinner } from './components/UIComponents';

// Main App Content Component
const AppContent = () => {
  const { isAuthenticated, loading } = useContext(AppContext);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl mb-6 shadow-lg">
            <Fuel className="text-white animate-pulse" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">GasTracker Pro</h2>
          <LoadingSpinner size="lg" />
          <p className="text-gray-600 mt-4">Initializing advanced analytics platform...</p>
        </div>
      </div>
    );
  }

  // Render appropriate component based on authentication state
  return isAuthenticated ? <Dashboard /> : <LoginForm />;
};

// Main App Component with Provider
const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;