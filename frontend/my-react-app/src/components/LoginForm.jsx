import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, LogIn, AlertTriangle, Loader, CheckCircle } from 'lucide-react';
import { useLogin, usePasswordValidation } from '../hooks/useAuth.jsx';

const LoginForm = ({ onSwitchToRegister, onSuccess }) => {
  const { login, loading, error, setError } = useLogin();
  const { validateEmail } = usePasswordValidation();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email) {
      errors.email = 'L\'adresse email est requise';
    } else if (!validateEmail(formData.email)) {
      errors.email = 'Format d\'email invalide';
    }
    
    if (!formData.password) {
      errors.password = 'Le mot de passe est requis';
    } else if (formData.password.length < 6) {
      errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (fieldErrors[field] && touched[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // Clear general error when user modifies form
    if (error) {
      setError(null);
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    // Validate field on blur if it has been touched
    if (field === 'email' && formData.email && !validateEmail(formData.email)) {
      setFieldErrors(prev => ({ ...prev, email: 'Format d\'email invalide' }));
    } else if (field === 'password' && formData.password && formData.password.length < 6) {
      setFieldErrors(prev => ({ ...prev, password: 'Le mot de passe doit contenir au moins 6 caractères' }));
    }
  };

  const handleSubmit = async () => {
    // Mark all fields as touched
    setTouched({ email: true, password: true });
    
    if (!validateForm()) return;

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      onSuccess?.();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <LogIn className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Connexion</h2>
        <p className="text-blue-100">Accédez à votre tableau de bord Gas Tracker</p>
      </div>

      <div className="space-y-6">
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start text-red-100">
            <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">Erreur de connexion</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        {/* Email Field */}
        <div>
          <label className="block text-sm font-medium text-blue-100 mb-2">
            Adresse email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              onKeyPress={handleKeyPress}
              className={`w-full pl-10 pr-4 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${
                fieldErrors.email && touched.email
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20 focus:ring-blue-500'
              }`}
              placeholder="votre.email@exemple.com"
              autoComplete="email"
              disabled={loading}
            />
            {formData.email && !fieldErrors.email && touched.email && validateEmail(formData.email) && (
              <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-400 w-5 h-5" />
            )}
          </div>
          {fieldErrors.email && touched.email && (
            <p className="mt-1 text-sm text-red-300 flex items-center">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-sm font-medium text-blue-100 mb-2">
            Mot de passe
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              onKeyPress={handleKeyPress}
              className={`w-full pl-10 pr-12 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${
                fieldErrors.password && touched.password
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20 focus:ring-blue-500'
              }`}
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
              disabled={loading}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {fieldErrors.password && touched.password && (
            <p className="mt-1 text-sm text-red-300 flex items-center">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) => handleInputChange('rememberMe', e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-blue-500 focus:ring-2"
              disabled={loading}
            />
            <span className="ml-2 text-sm text-blue-100">Se souvenir de moi</span>
          </label>
          <button
            type="button"
            className="text-sm text-blue-300 hover:text-white underline transition-colors"
            disabled={loading}
          >
            Mot de passe oublié ?
          </button>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !formData.email || !formData.password}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Connexion en cours...
            </>
          ) : (
            <>
              <LogIn className="w-5 h-5 mr-2" />
              Se connecter
            </>
          )}
        </button>

        {/* Demo Account */}
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-3">
          <p className="text-xs text-blue-100 mb-2">
            <strong>Compte de démonstration:</strong>
          </p>
          <div className="flex flex-col space-y-1 text-xs text-blue-200">
            <span>Email: demo@gastracker.com</span>
            <span>Mot de passe: demo123</span>
          </div>
        </div>
      </div>

      {/* Sign Up Link */}
      <div className="mt-8 text-center">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-transparent text-blue-100">Nouveau sur Gas Tracker ?</span>
          </div>
        </div>
        
        <p className="mt-4 text-blue-100">
          <button
            onClick={onSwitchToRegister}
            className="text-blue-300 hover:text-white font-semibold underline transition-colors"
            disabled={loading}
          >
            Créer un compte gratuitement
          </button>
        </p>
      </div>

      {/* Terms */}
      <div className="mt-6 text-center">
        <p className="text-xs text-blue-200">
          En vous connectant, vous acceptez nos{' '}
          <button className="underline hover:text-white transition-colors">
            conditions d'utilisation
          </button>{' '}
          et notre{' '}
          <button className="underline hover:text-white transition-colors">
            politique de confidentialité
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;