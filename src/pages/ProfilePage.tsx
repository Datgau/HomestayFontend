import React, { useState } from 'react';
import { useProfile, useUpdateProfile, useLoyaltyTransactions } from '../hooks/useAuth';
import { usePerformanceMonitor } from '../utils/performance';
import MemoryGame from '../components/Games/MemoryGame';

const ProfilePage: React.FC = () => {
  usePerformanceMonitor('ProfilePage');
  
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: loyaltyData, isLoading: loyaltyLoading } = useLoyaltyTransactions(0, 10);
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    avatarUrl: '',
  });

  React.useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        address: profile.address || '',
        avatarUrl: profile.avatarUrl || '',
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData, {
      onSuccess: () => {
        setIsEditing(false);
      },
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTransactionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'earned':
        return '🎉';
      case 'booking':
        return '🏠';
      case 'game':
        return '🎮';
      case 'bonus':
        return '🎁';
      case 'used':
        return '💰';
      default:
        return '🍄';
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded mb-8 w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-64 bg-gray-300 rounded-2xl mb-6"></div>
                <div className="h-48 bg-gray-300 rounded-2xl"></div>
              </div>
              <div className="h-96 bg-gray-300 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🍄❓</div>
          <h1 className="font-display text-3xl text-mushroom-700 mb-4">
            Profile Not Found
          </h1>
          <p className="text-gray-600">
            Unable to load your profile. Please try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-mushroom-700 mb-4">
            👤 My Profile
          </h1>
          <p className="text-gray-600">
            Manage your account information and track your loyalty points
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl text-mushroom-700">
                  Personal Information
                </h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-4 py-2 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 rounded-lg transition-colors"
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {!isEditing ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-mushroom-400 to-mushroom-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {profile.fullName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h3 className="font-display text-xl text-mushroom-700">
                        {profile.fullName}
                      </h3>
                      <p className="text-gray-600">{profile.email}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-forest-600 font-semibold">
                          🍄 {profile.loyaltyPoints} loyalty points
                        </span>
                        <span className={`text-sm px-2 py-1 rounded-full ${
                          profile.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {profile.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <p className="text-gray-600">
                        {profile.phone || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Member Since
                      </label>
                      <p className="text-gray-600">
                        {formatDate(profile.createdAt)}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Address
                      </label>
                      <p className="text-gray-600">
                        {profile.address || 'Not provided'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                        Avatar URL
                      </label>
                      <input
                        type="url"
                        name="avatarUrl"
                        value={formData.avatarUrl}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                        placeholder="https://example.com/avatar.jpg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-mushroom-700 mb-2">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-mushroom-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
                      placeholder="Enter your address"
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-6 py-3 bg-mushroom-500 hover:bg-mushroom-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                    >
                      {isUpdating ? 'Updating...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-3 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Loyalty Points History */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <h2 className="font-display text-2xl text-mushroom-700 mb-6">
                🍄 Loyalty Points History
              </h2>

              {loyaltyLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, index) => (
                    <div key={index} className="animate-pulse">
                      <div className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                          <div>
                            <div className="h-4 bg-gray-300 rounded w-32 mb-1"></div>
                            <div className="h-3 bg-gray-300 rounded w-24"></div>
                          </div>
                        </div>
                        <div className="h-4 bg-gray-300 rounded w-16"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : loyaltyData && loyaltyData.content.length > 0 ? (
                <div className="space-y-3">
                  {loyaltyData.content.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex justify-between items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">
                            {transaction.description}
                          </div>
                          <div className="text-sm text-gray-600">
                            {formatDate(transaction.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${
                          transaction.points > 0 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {transaction.points > 0 ? '+' : ''}{transaction.points}
                        </div>
                        <div className="text-sm text-gray-500">
                          Balance: {transaction.balanceAfter}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🍄</div>
                  <p className="text-gray-600">
                    No loyalty point transactions yet. Start booking to earn points!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats Card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <h3 className="font-display text-lg text-mushroom-700 mb-4">
                📊 Account Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Points</span>
                  <span className="font-bold text-forest-600">
                    🍄 {profile.loyaltyPoints}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Account Type</span>
                  <span className="font-semibold text-mushroom-600">
                    {profile.role === 'ADMIN' ? '👑 Admin' : '👤 Member'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Member Since</span>
                  <span className="text-gray-800">
                    {new Date(profile.createdAt).getFullYear()}
                  </span>
                </div>
              </div>
            </div>

            {/* Mini Game */}
            <MemoryGame 
              compact={false}
              onGameComplete={(score) => {
                console.log('Profile page game completed with score:', score);
              }}
            />

            {/* Quick Actions */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
              <h3 className="font-display text-lg text-mushroom-700 mb-4">
                ⚡ Quick Actions
              </h3>
              <div className="space-y-3">
                <a
                  href="/rooms"
                  className="block w-full px-4 py-3 bg-mushroom-100 hover:bg-mushroom-200 text-mushroom-700 rounded-lg transition-colors text-center font-semibold"
                >
                  🏨 Browse Rooms
                </a>
                <a
                  href="/bookings"
                  className="block w-full px-4 py-3 bg-forest-100 hover:bg-forest-200 text-forest-700 rounded-lg transition-colors text-center font-semibold"
                >
                  📅 My Bookings
                </a>
                {profile.role === 'ADMIN' && (
                  <a
                    href="/admin"
                    className="block w-full px-4 py-3 bg-earth-100 hover:bg-earth-200 text-earth-700 rounded-lg transition-colors text-center font-semibold"
                  >
                    ⚙️ Admin Panel
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;