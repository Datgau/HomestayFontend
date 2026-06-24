import React, { memo } from 'react';
import { Link } from 'react-router-dom';

interface CTASectionProps {
  isAuthenticated: boolean;
}

const CTASection: React.FC<CTASectionProps> = ({ isAuthenticated }) => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-mushroom-600 to-forest-600 text-white">
      <div className="container mx-auto text-center">
        <div className="text-6xl mb-6" role="img" aria-label="Star">🌟</div>
        <h2 className="font-display text-3xl mb-4">
          Ready for Your Magical Adventure?
        </h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
          Book your stay today and immerse yourself in the enchanting world of Mushroom Homestay. 
          Where every moment is filled with wonder and comfort.
        </p>
        <div className="space-x-4">
          <Link
            to="/rooms"
            className="inline-flex items-center px-8 py-3 bg-white text-mushroom-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
          >
            Book Now
          </Link>
          {!isAuthenticated && (
            <Link
              to="/register"
              className="inline-flex items-center px-8 py-3 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-mushroom-600 transition-colors"
            >
              Join Our Community
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default memo(CTASection);
