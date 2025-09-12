import React, { useState } from 'react';
import { Zap, TrendingUp, Shield, BarChart3, Users, Star } from 'lucide-react';
import LoginForm from './LoginForm.jsx';
import RegisterForm from './RegisterForm.jsx';

const AuthPage = ({ onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);

  const features = [
    {
      icon: Zap,
      title: 'Prix en temps réel',
      description: 'Surveillez les prix du gas Ethereum en temps réel avec des mises à jour toutes les 30 secondes'
    },
    {
      icon: TrendingUp,
      title: 'Prédictions IA',
      description: 'Algorithmes avancés pour prédire les tendances des prix du gas et optimiser vos transactions'
    },
    {
      icon: BarChart3,
      title: 'Analytics avancés',
      description: 'Analyses détaillées des tendances historiques et recommandations personnalisées'
    },
    {
      icon: Shield,
      title: 'Multi-chain',
      description: 'Support pour Ethereum, Polygon, BSC et autres blockchains populaires'
    }
  ];

  const testimonials = [
    {
      name: 'Marie Dubois',
      role: 'DeFi Trader',
      content: 'Gas Tracker m\'a permis d\'économiser plus de 2000€ en frais de transaction cette année.',
      rating: 5
    },
    {
      name: 'Pierre Martin',
      role: 'Développeur Blockchain',
      content: 'Interface intuitive et données précises. Un outil indispensable pour mes projets.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
          
          {/* Left Side - Branding & Features */}
          <div className="space-y-8">
            <div className="text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-4">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white">Gas Tracker</h1>
              </div>
              
              <h2 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Optimisez vos{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                  frais de gas
                </span>
              </h2>
              
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                Surveillez les prix du gas en temps réel, obtenez des prédictions IA 
                et économisez sur vos transactions blockchain.
              </p>

              <div className="flex items-center justify-center lg:justify-start space-x-6 mb-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">98%</div>
                  <div className="text-sm text-blue-200">Précision</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">25k+</div>
                  <div className="text-sm text-blue-200">Utilisateurs</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">€2M+</div>
                  <div className="text-sm text-blue-200">Économisés</div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div key={index} className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                        <p className="text-sm text-blue-100">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Testimonials */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Ce que disent nos utilisateurs</h3>
              <div className="space-y-4">
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-white">
                          {testimonial.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-white">{testimonial.name}</span>
                          <span className="text-sm text-blue-200">{testimonial.role}</span>
                        </div>
                        <div className="flex items-center space-x-1 mb-2">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                          ))}
                        </div>
                        <p className="text-sm text-blue-100">{testimonial.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side - Auth Forms */}
          <div className="flex items-center justify-center">
            <div className="w-full max-w-md">
              {isLogin ? (
                <LoginForm 
                  onSwitchToRegister={() => setIsLogin(false)}
                  onSuccess={onSuccess}
                />
              ) : (
                <RegisterForm 
                  onSwitchToLogin={() => setIsLogin(true)}
                  onSuccess={onSuccess}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-white/20">
          <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
            <div className="text-blue-200 mb-4 md:mb-0">
              <p>&copy; 2024 Gas Tracker. Tous droits réservés.</p>
            </div>
            <div className="flex space-x-6 text-blue-200">
              <button className="hover:text-white transition-colors">Conditions</button>
              <button className="hover:text-white transition-colors">Confidentialité</button>
              <button className="hover:text-white transition-colors">Support</button>
              <button className="hover:text-white transition-colors">Contact</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;