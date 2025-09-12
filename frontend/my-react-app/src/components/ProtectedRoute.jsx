import React from 'react';
import { LogOut, Settings, AlertTriangle, Clock, Loader } from 'lucide-react';
import { useAuth, useTokenExpiry } from '../hooks/useAuth.jsx';

const ProtectedRoute = ({ children }) => {
  const { user, loading, initialized, logout, getUserInitials, getSubscriptionTier } = useAuth();
  const { isExpiringSoon, formattedTime } = useTokenExpiry();

  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Chargement de votre dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // This should be handled by parent component
  }

  const handleLogout = async () => {
    await logout();
  };

  const subscriptionTier = getSubscriptionTier();
  const userInitials = getUserInitials();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side - Logo and title */}
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">GT</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Gas Tracker</h1>
              
              {/* Subscription tier badge */}
              <span className={`ml-3 px-2 py-1 text-xs font-medium rounded-full ${
                subscriptionTier === 'free' 
                  ? 'bg-gray-100 text-gray-800' 
                  : subscriptionTier === 'premium' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-purple-100 text-purple-800'
              }`}>
                {subscriptionTier.toUpperCase()}
              </span>
              
              {/* Session expiry warning */}
              {isExpiringSoon && (
                <div className="ml-4 flex items-center text-orange-600 text-sm bg-orange-50 px-2 py-1 rounded-lg">
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Session expire dans {formattedTime}</span>
                  <Clock className="w-4 h-4 sm:hidden" />
                </div>
              )}
            </div>
            
            {/* Right side - User menu */}
            <div className="flex items-center space-x-4">
              {/* User info */}
              <div className="flex items-center text-sm text-gray-700">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full mr-2">
                  {userInitials}
                </div>
                <div className="hidden sm:block">
                  <p className="font-medium">{user.full_name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              
              {/* Settings button */}
              <button
                className="flex items-center px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Paramètres"
              >
                <Settings className="w-4 h-4" />
              </button>
              
              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-sm text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <p>Gas Tracker v1.0.0 - Session sécurisée</p>
            <div className="flex items-center space-x-4">
              <span>Bienvenue, {user.full_name?.split(' ')[0] || 'Utilisateur'}</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1" title="Connecté"></div>
                <span className="text-xs">En ligne</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProtectedRoute;