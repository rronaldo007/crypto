import React, { useState, useContext } from 'react';
import { Fuel, Mail, Lock, Eye, EyeOff, Shield, Zap, Award, Globe, Github, Star } from 'lucide-react';
import { Card, CardContent, Button, Input, Checkbox } from './UIComponents';
import { AppContext } from '../contexts/AuthContext';

const LoginForm = () => {
  const { login } = useContext(AppContext);
  const [email, setEmail] = useState('demo@gastrack.pro');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await login(email, password);
    } catch (error) {
      setError('Login failed. Please check your credentials.');
      console.error('Login failed:', error);
    }
    
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-2xl">
          <CardContent className="p-8">
            {/* Logo and Branding */}
            <div className="text-center mb-8">
              <div className="inline-flex p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl mb-6 shadow-lg">
                <Fuel className="text-white" size={40} />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
                GasTracker Pro
              </h1>
              <p className="text-gray-600">Advanced Blockchain Analytics Platform</p>
              
              {/* Feature Pills */}
              <div className="flex items-center justify-center gap-4 mt-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Shield size={14} />
                  <span>Secure</span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap size={14} />
                  <span>Real-time</span>
                </div>
                <div className="flex items-center gap-1">
                  <Award size={14} />
                  <span>Professional</span>
                </div>
              </div>
            </div>
            
            {/* Login Form */}
            <div className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                icon={Mail}
                onKeyPress={handleKeyPress}
                required
              />
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full p-4 pl-12 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter your password"
                  />
                  <Lock size={18} className="absolute left-4 top-4 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              
              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                  {error}
                </div>
              )}
              
              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <Checkbox
                  label="Remember me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  Forgot password?
                </a>
              </div>
              
              {/* Login Button */}
              <Button 
                onClick={handleLogin} 
                className="w-full" 
                loading={loading}
                variant="gradient"
                size="lg"
              >
                {loading ? 'Signing in...' : 'Sign In to Dashboard'}
              </Button>
              
              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>
              
              {/* Social Login */}
              <div className="grid grid-cols-2 gap-3">
                <Button variant="secondary" className="w-full" icon={Globe}>
                  Google
                </Button>
                <Button variant="secondary" className="w-full" icon={Github}>
                  GitHub
                </Button>
              </div>
              
              {/* Sign Up Link */}
              <div className="text-center pt-4">
                <p className="text-sm text-gray-600">
                  Don't have an account? 
                  <a href="#" className="text-blue-600 hover:text-blue-700 ml-1 font-medium">Sign up for free</a>
                </p>
              </div>
            </div>
            
            {/* Demo Account Info */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <Star size={16} className="text-white" />
                  </div>
                  <p className="font-semibold text-gray-900">Demo Account Ready</p>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Explore the full platform with pre-configured demo data and analytics
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                  <span className="bg-white px-2 py-1 rounded-full">✓ Real-time data simulation</span>
                  <span className="bg-white px-2 py-1 rounded-full">✓ All features unlocked</span>
                  <span className="bg-white px-2 py-1 rounded-full">✓ No credit card required</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Protected by enterprise-grade security • 
            <a href="#" className="text-blue-600 hover:text-blue-700 ml-1">Privacy Policy</a> • 
            <a href="#" className="text-blue-600 hover:text-blue-700 ml-1">Terms of Service</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;