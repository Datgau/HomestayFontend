import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRegister } from '../hooks/useAuth';
import { authStore } from '../stores/authStore';
import { usePerformanceMonitor } from '../utils/performance';
import QuizGame from '../components/Games/QuizGame';

const RegisterPage: React.FC = () => {
  usePerformanceMonitor('RegisterPage');
  
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();
  const { isAuthenticated } = authStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const validateForm = useCallback(() => {
    if (!formData.email || !formData.password || !formData.fullName) {
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      return false;
    }
    
    if (formData.password.length < 6) {
      return false;
    }
    
    if (!acceptTerms) {
      return false;
    }
    
    return true;
  }, [formData, acceptTerms]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const { confirmPassword, ...registerData } = formData;
    
    register(registerData, {
      onSuccess: () => {
        navigate('/', { replace: true });
      },
    });
  }, [formData, validateForm, register, navigate]);

  const passwordsMatch = formData.password === formData.confirmPassword;
  const passwordValid = formData.password.length >= 6;

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-mushroom-50 to-earth-50 flex items-center justify-center p-4">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 text-4xl animate-float opacity-20">🍄</div>
        <div className="absolute top-32 right-20 text-3xl animate-bounce-slow opacity-20">🌿</div>
        <div className="absolute bottom-40 left-32 text-5xl animate-wiggle opacity-20">🦋</div>
        <div className="absolute bottom-10 right-10 text-4xl animate-float opacity-20">🌸</div>
        <div className="absolute top-1/2 left-1/4 text-2xl animate-sparkle opacity-10">✨</div>
      </div>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Registration Form */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-mushroom-200 p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center space-x-2 group mb-6">
              <div className="text-4xl group-hover:animate-wiggle">🍄</div>
              <div className="font-display text-2xl text-mushroom-700">
                Mushroom Homestay
              </div>
            </Link>
            
            <h1 className="font-display text-3xl text-mushroom-700 mb-2">
              Join Our Community
            </h1>
            <p className="text-gray-600">
              Create your account and start your magical journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors"
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Email Address *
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

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors"
                placeholder="Enter your phone number"
              />
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Address
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors"
                placeholder="Enter your address"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors pr-12 ${
                    formData.password && !passwordValid
                      ? 'border-red-300 bg-red-50'
                      : 'border-mushroom-300'
                  }`}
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
              {formData.password && !passwordValid && (
                <p className="text-red-600 text-sm mt-1">Password must be at least 6 characters</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-mushroom-700 mb-2">
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent transition-colors pr-12 ${
                    formData.confirmPassword && !passwordsMatch
                      ? 'border-red-300 bg-red-50'
                      : 'border-mushroom-300'
                  }`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-mushroom-600 transition-colors"
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {formData.confirmPassword && !passwordsMatch && (
                <p className="text-red-600 text-sm mt-1">Passwords do not match</p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 rounded border-mushroom-300 text-mushroom-600 focus:ring-mushroom-500"
              />
              <label htmlFor="acceptTerms" className="text-sm text-gray-600">
                I agree to the{' '}
                <Link to="/terms" className="text-mushroom-600 hover:text-mushroom-700 transition-colors">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-mushroom-600 hover:text-mushroom-700 transition-colors">
                  Privacy Policy
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={isPending || !validateForm()}
              className="w-full px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              {isPending ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating account...</span>
                </div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-mushroom-600 hover:text-mushroom-700 font-semibold transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        {/* Interactive Game Section */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl text-mushroom-700 mb-4">
              🧠 Test Your Knowledge
            </h2>
            <p className="text-gray-600 mb-6">
              While you're here, why not test your knowledge about nature and travel? 
              Complete the quiz to earn bonus points when you sign up!
            </p>
          </div>

          <QuizGame 
            compact={false}
            onGameComplete={(score) => {
              console.log('Quiz completed with score:', score);
              // Could store this score and award bonus points on registration
            }}
          />

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-mushroom-200 text-center">
            <div className="text-4xl mb-3">🎯</div>
            <h3 className="font-display text-xl text-mushroom-700 mb-2">
              Member Benefits
            </h3>
            <div className="text-left space-y-2 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <span className="text-forest-600">🍄</span>
                <span>Earn loyalty points with every booking</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-forest-600">🎮</span>
                <span>Save your game progress across devices</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-forest-600">🏆</span>
                <span>Unlock exclusive achievements and rewards</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-forest-600">💰</span>
                <span>Get special discounts and early access</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-forest-600">📧</span>
                <span>Receive personalized travel recommendations</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;