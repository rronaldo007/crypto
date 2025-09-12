import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, UserPlus, AlertTriangle, Loader, CheckCircle } from 'lucide-react';
import { useRegister, usePasswordValidation } from '../hooks/useAuth.jsx';

const RegisterForm = ({ onSwitchToLogin, onSuccess }) => {
  const { register, loading, error, setError } = useRegister();
  const { validatePassword, validateEmail } = usePasswordValidation();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [passwordValidation, setPasswordValidation] = useState(null);

  const validateForm = () => {
    const errors = {};
    
    if (!formData.fullName.trim()) {
      errors.fullName = 'Le nom complet est requis';
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = 'Le nom doit contenir au moins 2 caractères';
    }
    
    if (!formData.email) {
      errors.email = 'L\'adresse email est requise';
    } else if (!validateEmail(formData.email)) {
      errors.email = 'Format d\'email invalide';
    }
    
    if (!formData.password) {
      errors.password = 'Le mot de passe est requis';
    } else if (!passwordValidation?.isValid) {
      errors.password = 'Le mot de passe ne respecte pas les critères de sécurité';
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'La confirmation du mot de passe est requise';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // Clear general error when user modifies form
    if (error) {
      setError(null);
    }

    // Validate password in real-time
    if (field === 'password') {
      setPasswordValidation(validatePassword(value));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const result = await register(
      formData.email, 
      formData.password, 
      formData.fullName.trim()
    );
    
    if (result.success) {
      onSuccess?.();
    }
  };

  const getStrengthColor = (score) => {
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
    return colors[score - 1] || 'bg-red-500';
  };

  const getStrengthTextColor = (score) => {
    const colors = ['text-red-600', 'text-orange-600', 'text-yellow-600', 'text-blue-600', 'text-green-600'];
    return colors[score - 1] || 'text-red-600';
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Créer un compte</h2>
        <p className="text-blue-100">Rejoignez Gas Tracker pour optimiser vos transactions</p>
      </div>

      <div className="space-y-6">
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-center text-red-100">
            <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-blue-100 mb-2">
            Nom complet
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                fieldErrors.fullName 
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20'
              }`}
              placeholder="Jean Dupont"
              autoComplete="name"
            />
          </div>
          {fieldErrors.fullName && (
            <p className="mt-1 text-sm text-red-300">{fieldErrors.fullName}</p>
          )}
        </div>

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
              className={`w-full pl-10 pr-4 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                fieldErrors.email 
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20'
              }`}
              placeholder="votre.email@exemple.com"
              autoComplete="email"
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1 text-sm text-red-300">{fieldErrors.email}</p>
          )}
        </div>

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
              className={`w-full pl-10 pr-12 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                fieldErrors.password 
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20'
              }`}
              placeholder="Choisissez un mot de passe fort"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          
          {formData.password && passwordValidation && (
            <div className="mt-2 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-blue-100">Force du mot de passe</span>
                <span className={`font-medium ${getStrengthTextColor(passwordValidation.score)}`}>
                  {passwordValidation.strength}
                </span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor(passwordValidation.score)}`}
                  style={{ width: `${(passwordValidation.score / 5) * 100}%` }}
                />
              </div>
              
              <div className="text-xs space-y-1">
                {Object.entries(passwordValidation.requirements).map(([req, met]) => (
                  <div key={req} className={`flex items-center ${met ? 'text-green-300' : 'text-gray-300'}`}>
                    <CheckCircle className={`w-3 h-3 mr-1 ${met ? 'text-green-400' : 'text-gray-400'}`} />
                    <span>
                      {req === 'minLength' && '8 caractères minimum'}
                      {req === 'hasUpperCase' && 'Une majuscule'}
                      {req === 'hasLowerCase' && 'Une minuscule'}
                      {req === 'hasNumbers' && 'Un chiffre'}
                      {req === 'hasNonalphas' && 'Un caractère spécial'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {fieldErrors.password && (
            <p className="mt-1 text-sm text-red-300">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-100 mb-2">
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className={`w-full pl-10 pr-12 py-3 bg-white/10 border rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                fieldErrors.confirmPassword 
                  ? 'border-red-500/50 focus:ring-red-500' 
                  : 'border-white/20'
              }`}
              placeholder="Confirmez votre mot de passe"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {formData.confirmPassword && formData.password !== formData.confirmPassword && (
            <p className="mt-1 text-sm text-red-300">Les mots de passe ne correspondent pas</p>
          )}
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-sm text-red-300">{fieldErrors.confirmPassword}</p>
          )}
        </div>

        <div className="flex items-start">
          <input
            type="checkbox"
            className="w-4 h-4 mt-1 text-green-600 bg-white/10 border-white/20 rounded focus:ring-green-500 focus:ring-2"
          />
          <span className="ml-2 text-sm text-blue-100">
            J'accepte les{' '}
            <button className="text-green-300 hover:text-white underline">
              conditions d'utilisation
            </button>{' '}
            et la{' '}
            <button className="text-green-300 hover:text-white underline">
              politique de confidentialité
            </button>
          </span>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || formData.password !== formData.confirmPassword}
          className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Création du compte...
            </>
          ) : (
            <>
              <UserPlus className="w-5 h-5 mr-2" />
              Créer mon compte
            </>
          )}
        </button>
      </div>

      <div className="mt-8 text-center">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-transparent text-blue-100">Ou</span>
          </div>
        </div>
        
        <p className="mt-4 text-blue-100">
          Déjà un compte ?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-green-300 hover:text-white font-semibold underline transition-colors"
          >
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;