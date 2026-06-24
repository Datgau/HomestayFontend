import React from 'react';
import { Link } from 'react-router-dom';
import MemoryGame from '../components/Games/MemoryGame';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-mushroom-50 to-earth-50 flex items-center justify-center p-4">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 text-4xl animate-float opacity-20">🍄</div>
        <div className="absolute top-40 right-32 text-3xl animate-bounce-slow opacity-20">🌿</div>
        <div className="absolute bottom-32 left-40 text-5xl animate-wiggle opacity-20">🦋</div>
        <div className="absolute bottom-20 right-20 text-4xl animate-float opacity-20">🌸</div>
        <div className="absolute top-1/3 right-1/4 text-2xl animate-sparkle opacity-10">✨</div>
        <div className="absolute bottom-1/3 left-1/4 text-3xl animate-leaf-fall opacity-10">🍃</div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* 404 Message */}
        <div className="text-center lg:text-left flex flex-col justify-center">
          <div className="mb-8">
            <div className="text-8xl mb-4 animate-bounce-slow">🍄❓</div>
            <h1 className="font-display text-6xl text-mushroom-700 mb-4">
              404
            </h1>
            <h2 className="font-display text-3xl text-mushroom-600 mb-6">
              Oops! You've wandered off the path
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-lg">
              It seems like you've discovered a hidden part of our enchanted forest that doesn't exist yet. 
              Don't worry, even the best explorers sometimes take a wrong turn!
            </p>
          </div>

          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center lg:justify-start">
            <Link
              to="/"
              className="inline-flex items-center px-8 py-3 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-xl transition-colors shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🏠 Return Home
            </Link>
            <Link
              to="/rooms"
              className="inline-flex items-center px-8 py-3 border-2 border-mushroom-500 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-xl transition-colors"
            >
              🏨 Browse Rooms
            </Link>
          </div>

          {/* Fun Facts */}
          <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-mushroom-200">
            <h3 className="font-display text-xl text-mushroom-700 mb-4">
              🌟 Did you know?
            </h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start space-x-2">
                <span className="text-forest-600 mt-1">🍄</span>
                <span>There are over 10,000 known species of mushrooms in the world!</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-forest-600 mt-1">🌲</span>
                <span>Mushrooms can help trees communicate through underground networks.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-forest-600 mt-1">✨</span>
                <span>Some mushrooms glow in the dark naturally - just like our magical homestay!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Game */}
        <div className="flex flex-col justify-center">
          <div className="text-center mb-6">
            <h3 className="font-display text-2xl text-mushroom-700 mb-2">
              🎮 Play While You're Here
            </h3>
            <p className="text-gray-600">
              Since you've found this hidden spot, why not enjoy a quick memory game? 
              Test your skills while we guide you back to the main path!
            </p>
          </div>

          <MemoryGame 
            compact={false}
            onGameComplete={(score) => {
              console.log('404 page game completed with score:', score);
            }}
          />

          <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-mushroom-200 text-center">
            <div className="text-3xl mb-2">🎁</div>
            <h4 className="font-display text-lg text-mushroom-700 mb-2">
              Lost but Found a Treasure!
            </h4>
            <p className="text-sm text-gray-600 mb-3">
              You discovered our secret 404 page! That's worth some bonus points in our book.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center px-4 py-2 bg-forest-500 hover:bg-forest-600 text-white font-semibold rounded-lg transition-colors text-sm"
            >
              Join Us for Rewards
            </Link>
          </div>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="absolute top-8 left-8 right-8 z-20">
        <nav className="bg-white/80 backdrop-blur-sm rounded-lg px-4 py-2 shadow-md border border-mushroom-200">
          <div className="flex items-center space-x-2 text-sm">
            <Link to="/" className="text-mushroom-600 hover:text-mushroom-700 transition-colors">
              🏠 Home
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">404 - Page Not Found</span>
          </div>
        </nav>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-forest-400 via-mushroom-400 to-earth-400"></div>
    </div>
  );
};

export default NotFoundPage;