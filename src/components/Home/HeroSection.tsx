import React, { memo } from 'react';

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({ 
  title = "Welcome to Mushroom Homestay",
  subtitle = "Experience the magic of nature in our whimsical mushroom-themed homestay. Where comfort meets adventure in the heart of the enchanted forest."
}) => {
  return (
    <div className="mb-8">
      <div className="text-8xl mb-4 animate-float" role="img" aria-label="Mushroom">🍄</div>
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-mushroom-700 mb-6">
        {title}
      </h1>
      <p className="text-xl text-gray-600 max-w-3xl mx-auto font-mushroom">
        {subtitle}
      </p>
    </div>
  );
};

// Memoize để tránh re-render không cần thiết
export default memo(HeroSection);
