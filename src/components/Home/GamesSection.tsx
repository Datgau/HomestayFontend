import React, { memo, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';

// Lazy load games để giảm bundle size ban đầu
const MushroomClicker = lazy(() => import('../Games/MushroomClicker'));
const MemoryGame = lazy(() => import('../Games/MemoryGame'));

interface GamesSectionProps {
  isAuthenticated: boolean;
  onScoreUpdate?: (score: number) => void;
  onGameComplete?: (score: number) => void;
}

const GameLoadingFallback: React.FC = () => (
  <div className="bg-white/80 rounded-2xl shadow-lg border border-mushroom-200 p-8 flex items-center justify-center min-h-[300px]">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-mushroom-500 mx-auto mb-4"></div>
      <p className="text-gray-600">Loading game...</p>
    </div>
  </div>
);

const GamesSection: React.FC<GamesSectionProps> = ({ 
  isAuthenticated, 
  onScoreUpdate, 
  onGameComplete 
}) => {
  const isDev = import.meta.env.DEV;

  const handleScoreUpdate = (score: number) => {
    if (isDev) {
      console.log('Score updated:', score);
    }
    if (isAuthenticated && onScoreUpdate) {
      onScoreUpdate(score);
    }
  };

  const handleGameComplete = (score: number) => {
    if (isDev) {
      console.log('Memory game completed with score:', score);
    }
    if (isAuthenticated && onGameComplete) {
      onGameComplete(score);
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-forest-50 to-mushroom-50">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl text-mushroom-700 mb-4">
            🎮 Interactive Fun Zone
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            While you explore our website, enjoy these fun minigames! 
            {isAuthenticated && (
              <span className="text-forest-600 font-semibold">
                {' '}Earn points and unlock achievements as you play!
              </span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Mushroom Clicker Game - Lazy loaded */}
          <Suspense fallback={<GameLoadingFallback />}>
            <MushroomClicker 
              compact={false}
              onScoreUpdate={handleScoreUpdate}
            />
          </Suspense>

          {/* Memory Game - Lazy loaded */}
          <Suspense fallback={<GameLoadingFallback />}>
            <MemoryGame 
              compact={false}
              onGameComplete={handleGameComplete}
            />
          </Suspense>
        </div>

        {!isAuthenticated && (
          <div className="text-center mt-8 p-6 bg-white/80 rounded-xl border border-mushroom-200">
            <div className="text-4xl mb-3" role="img" aria-label="Gift">🎁</div>
            <h3 className="font-display text-xl text-mushroom-700 mb-2">
              Join Us for More Fun!
            </h3>
            <p className="text-gray-600 mb-4">
              Sign up to save your game progress, earn loyalty points, and unlock exclusive rewards!
            </p>
            <div className="space-x-4">
              <Link
                to="/register"
                className="inline-flex items-center px-6 py-2 bg-mushroom-500 hover:bg-mushroom-600 text-white font-semibold rounded-lg transition-colors"
              >
                Sign Up Free
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-6 py-2 border border-mushroom-300 text-mushroom-600 hover:bg-mushroom-50 font-semibold rounded-lg transition-colors"
              >
                Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default memo(GamesSection);
