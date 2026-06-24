import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { RoomResponse } from '../../types/api';
import { SKELETON_CARDS_COUNT } from './constants';

interface FeaturedRoomsProps {
  rooms?: RoomResponse[];
  isLoading: boolean;
}

const RoomSkeleton: React.FC = () => (
  <div className="bg-white/80 rounded-2xl shadow-lg border border-mushroom-200 overflow-hidden animate-pulse">
    <div className="h-48 bg-gray-300"></div>
    <div className="p-6">
      <div className="h-4 bg-gray-300 rounded mb-2"></div>
      <div className="h-4 bg-gray-300 rounded w-2/3 mb-4"></div>
      <div className="h-6 bg-gray-300 rounded w-1/3"></div>
    </div>
  </div>
);

const RoomCard: React.FC<{ room: RoomResponse }> = memo(({ room }) => (
  <Link
    to={`/rooms/${room.id}`}
    className="group bg-white/80 rounded-2xl shadow-lg border border-mushroom-200 overflow-hidden hover:shadow-xl transition-all transform hover:scale-105"
  >
    <div className="relative h-48 overflow-hidden">
      <img
        src={room.thumbnailUrl || '/api/placeholder/400/300'}
        alt={room.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        loading="lazy"
      />
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-semibold text-mushroom-700">
        ⭐ {room.averageRating?.toFixed(1) || 'N/A'}
      </div>
    </div>
    
    <div className="p-6">
      <h3 className="font-display text-xl text-mushroom-700 mb-2 group-hover:text-mushroom-600 transition-colors">
        {room.name}
      </h3>
      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
        {room.description}
      </p>
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold text-mushroom-600">
          ${room.pricePerNight}
          <span className="text-sm font-normal text-gray-500">/night</span>
        </div>
        <div className="text-sm text-gray-500">
          👥 {room.capacity} guests
        </div>
      </div>
    </div>
  </Link>
));

RoomCard.displayName = 'RoomCard';

const FeaturedRooms: React.FC<FeaturedRoomsProps> = ({ rooms, isLoading }) => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl text-mushroom-700 mb-4">
            Featured Rooms
          </h2>
          <p className="text-gray-600">
            Discover our most popular and highly-rated accommodations
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: SKELETON_CARDS_COUNT }, (_, index) => (
              <RoomSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms?.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/rooms"
            className="inline-flex items-center px-8 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-xl transition-colors shadow-lg hover:shadow-xl"
            aria-label="View all available rooms"
          >
            View All Rooms
            <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default memo(FeaturedRooms);
