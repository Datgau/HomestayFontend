import React, { memo } from 'react';

const FEATURES = [
  {
    icon: '🏠',
    title: 'Cozy Accommodations',
    description: 'Uniquely designed rooms with mushroom-themed decor and modern amenities for ultimate comfort.',
    colorClass: 'mushroom',
  },
  {
    icon: '🌲',
    title: 'Nature Immersion',
    description: 'Surrounded by lush forests and pristine nature, perfect for hiking, bird watching, and relaxation.',
    colorClass: 'forest',
  },
  {
    icon: '🎮',
    title: 'Interactive Fun',
    description: 'Enjoy our unique minigames and activities designed to make your stay memorable and engaging.',
    colorClass: 'earth',
  },
] as const;

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl text-mushroom-700 mb-4">
            Why Choose Mushroom Homestay?
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover the perfect blend of comfort, nature, and magical experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <div 
              key={feature.title}
              className={`text-center p-6 bg-white/80 rounded-2xl shadow-lg border border-${feature.colorClass}-200 hover:shadow-xl transition-shadow`}
            >
              <div className="text-5xl mb-4" role="img" aria-label={feature.title}>
                {feature.icon}
              </div>
              <h3 className={`font-display text-xl text-${feature.colorClass}-700 mb-3`}>
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(FeaturesSection);
