import React, { useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLogin } from '../hooks/useAuth';
import { authStore } from '../stores/authStore';
import { usePerformanceMonitor } from '../utils/performance';
import MushroomClicker from '../components/Games/MushroomClicker';

const LoginPage: React.FC = () => {
  usePerformanceMonitor('LoginPage');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { mutate: login, isPending } = useLogin();
  const { isAuthenticated } = authStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      return;
    }

    login(formData, {
      onSuccess: () => {
        const from = (location.state as any)?.from?.pathname || '/';
        navigate(from, { replace: true });
      },
    });
  }, [formData, login, navigate, location]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-mushroom-50 to-earth-50 flex items-center justify-center p-4">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 text-4xl animate-float opacity-20">🍄</div>
        <div className="absolute top-40 right-32 text-3xl animate-bounce-slow opacity-20">🌿</div>
        <div className="absolute bottom-32 left-40 text-5xl animate-wiggle opacity-20">🦋</div>
        <div className="absolute bottom-20 right-20 text-4xl animate-float opacity-20">🌸</div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Login Form */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-mushroom-200 p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center space-x-2 group mb-6">
              <div className="text-4xl group-hover:animate-wiggle">🍄</div>
              <div className="font-display text-2xl text-mushroom-700">
                Mushroom Homestay
              </div>
            </Link>
            
            <h1 className="font-display text-3xl text-mushroom-700 mb-2">
              Welcome Back!
            </h1>
            <p className="text-gray-600">
              Sign in to continue your magical journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-mushroom-600 transition-colors"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="rounded border-mushroom-300 text-mushroom-600 focus:ring-mushroom-500"
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-mushroom-600 hover:text-mushroom-700 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isPending || !formData.email || !formData.password}
              className="w-full px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              {isPending ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-mushroom-600 hover:text-mushroom-700 font-semibold transition-colors"
              >
                Sign up here
              </Link>
            </p>
          </div>

          {/* Demo Accounts */}
          <div className="mt-6 p-4 bg-forest-50 rounded-lg border border-forest-200">
            <h3 className="font-semibold text-forest-700 mb-2 text-center">Demo Accounts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div className="text-center">
                <div className="font-medium text-forest-600">Admin</div>
                <div className="text-gray-600">admin@mushroom.com</div>
                <div className="text-gray-600">admin123</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-forest-600">User</div>
                <div className="text-gray-600">user@example.com</div>
                <div className="text-gray-600">password</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Game Section */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl text-mushroom-700 mb-4">
              🎮 Play While You Wait
            </h2>
            <p className="text-gray-600 mb-6">
              Enjoy our mushroom clicker game! Sign in to save your progress and earn loyalty points.
            </p>
          </div>

          <MushroomClicker 
            compact={false}
            onScoreUpdate={(score) => {
              console.log('Guest score:', score);
            }}
          />

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-mushroom-200 text-center">
            <div className="text-4xl mb-3">🎁</div>
            <h3 className="font-display text-xl text-mushroom-700 mb-2">
              Join Our Community
            </h3>
            <p className="text-gray-600 mb-4">
              Create an account to unlock exclusive features, save your game progress, 
              and earn loyalty points with every booking!
            </p>
            <Link
              to="/register"
              className="inline-flex items-center px-6 py-2 bg-forest-500 hover:bg-forest-600 text-white font-semibold rounded-lg transition-colors"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;