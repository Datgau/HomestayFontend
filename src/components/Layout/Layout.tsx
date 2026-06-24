import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useProfile } from '../../hooks/useAuth';
import { authStore } from '../../stores/authStore';
import { useWebSocket } from '../../hooks/useWebSocket';
import Header from './Header';
import Footer from './Footer';
import FloatingElements from '../UI/FloatingElements';

const Layout: React.FC = () => {
  const { isAuthenticated } = authStore();
  const { data: profile } = useProfile();
  
  // Initialize WebSocket connection for authenticated users
  useWebSocket();

  // Update user data when profile is fetched
  useEffect(() => {
    if (profile) {
      authStore.getState().setUser(profile);
    }
  }, [profile]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-mushroom-50 to-earth-50 relative overflow-x-hidden">
      {/* Floating background elements */}
      <FloatingElements />
      
      {/* Main layout */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        
        <main className="flex-1">
          <Outlet />
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default Layout;