import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse } from '../config/api';
import { RoomResponse, RoomSearchParams } from '../types/api';
import { authStore } from '../stores/authStore';
import { usePerformanceMonitor } from '../utils/performance';
import {
  HeroSection,
  SearchSection,
  FeaturesSection,
  FeaturedRooms,
  GamesSection,
  CTASection,
  DecorativeElements,
} from '../components/Home';

const HomePage: React.FC = () => {
  usePerformanceMonitor('HomePage');
  
  const navigate = useNavigate();
  const { isAuthenticated } = authStore();
  const [searchParams, setSearchParams] = useState<RoomSearchParams>({
    checkIn: '',
    checkOut: '',
    guests: 2,
  });

  // Fetch featured rooms
  const { data: featuredRooms, isLoading: roomsLoading } = useQuery({
    queryKey: ['featured-rooms'],
    queryFn: async () => {
      const response = await api.get(endpoints.client.rooms, {
        params: { size: 6, sortBy: 'averageRating', sortDir: 'desc' }
      });
      const result = handleApiResponse<{ content: RoomResponse[] }>(response);
      return result.content;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Handle search form submission
  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchParams.checkIn || !searchParams.checkOut) {
      return;
    }

    const searchQuery = new URLSearchParams({
      checkIn: searchParams.checkIn,
      checkOut: searchParams.checkOut,
      guests: searchParams.guests.toString(),
    });

    navigate(`/rooms?${searchQuery.toString()}`);
  }, [searchParams, navigate]);

  // Update search parameters - memoized callback
  const updateSearchParam = useCallback((key: keyof RoomSearchParams, value: string | number) => {
    setSearchParams(prev => ({ ...prev, [key]: value }));
  }, []);

  // SEO: Update document title and meta tags
  useEffect(() => {
    document.title = 'Mushroom Homestay - Magical Nature Retreat & Cozy Accommodations';
    
    // Update meta description if exists
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 
        'Experience the magic of nature at Mushroom Homestay. Book unique mushroom-themed rooms surrounded by lush forests. Perfect for relaxation, hiking, and memorable stays.'
      );
    }
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section với Search */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="container mx-auto text-center relative z-10">
          <HeroSection />
          <SearchSection
            searchParams={searchParams}
            onSearch={handleSearch}
            onParamChange={updateSearchParam}
          />
        </div>
        <DecorativeElements />
      </section>

      {/* Features Section */}
      <FeaturesSection />

      {/* Featured Rooms */}
      <FeaturedRooms rooms={featuredRooms} isLoading={roomsLoading} />

      {/* Interactive Games Section */}
      <GamesSection isAuthenticated={isAuthenticated} />

      {/* Call to Action */}
      <CTASection isAuthenticated={isAuthenticated} />
    </div>
  );
};

export default HomePage;
