import React, { useCallback, useEffect, useState } from 'react';
import { gameStore } from '../../stores/gameStore';
import { useInterval, useTimeout } from '../../utils/performance';

interface MushroomClickerProps {
  compact?: boolean;
  onScoreUpdate?: (score: number) => void;
}

const MushroomClicker: React.FC<MushroomClickerProps> = ({ 
  compact = false, 
  onScoreUpdate 
}) => {
  const { 
    clickerGame, 
    updateClickerScore, 
    purchaseUpgrade, 
    unlockAchievement 
  } = gameStore();
  
  const [clickAnimation, setClickAnimation] = useState(false);
  const [floatingPoints, setFloatingPoints] = useState<Array<{
    id: number;
    points: number;
    x: number;
    y: number;
  }>>([]);
  const [autoClickerActive, setAutoClickerActive] = useState(false);

  // Auto-clicker effect
  useInterval(() => {
    if (clickerGame.autoClickers > 0) {
      const autoPoints = clickerGame.autoClickers * clickerGame.multiplier;
      updateClickerScore(autoPoints);
      onScoreUpdate?.(clickerGame.score + autoPoints);
      setAutoClickerActive(true);
      setTimeout(() => setAutoClickerActive(false), 200);
    }
  }, clickerGame.autoClickers > 0 ? 1000 : null);

  // Check achievements
  useEffect(() => {
    clickerGame.achievements.forEach(achievement => {
      if (!achievement.unlocked) {
        let shouldUnlock = false;
        
        switch (achievement.condition.type) {
          case 'score':
            shouldUnlock = clickerGame.score >= achievement.condition.target;
            break;
          case 'level':
            shouldUnlock = clickerGame.level >= achievement.condition.target;
            break;
        }
        
        if (shouldUnlock) {
          unlockAchievement(achievement.id);
        }
      }
    });
  }, [clickerGame.score, clickerGame.level, clickerGame.achievements, unlockAchievement]);

  const handleMushroomClick = useCallback((event: React.MouseEvent) => {
    const points = clickerGame.multiplier;
    updateClickerScore(points);
    onScoreUpdate?.(clickerGame.score + points);
    
    // Animation effects
    setClickAnimation(true);
    setTimeout(() => setClickAnimation(false), 200);
    
    // Floating points animation
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const newFloatingPoint = {
      id: Date.now(),
      points,
      x,
      y,
    };
    
    setFloatingPoints(prev => [...prev, newFloatingPoint]);
    
    // Remove floating point after animation
    setTimeout(() => {
      setFloatingPoints(prev => prev.filter(p => p.id !== newFloatingPoint.id));
    }, 1000);
  }, [clickerGame.multiplier, clickerGame.score, updateClickerScore, onScoreUpdate]);

  const handleUpgradePurchase = useCallback((upgradeId: string) => {
    purchaseUpgrade(upgradeId);
  }, [purchaseUpgrade]);

  if (compact) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-mushroom-200">
        <div className="text-center">
          <h3 className="font-display text-lg text-mushroom-700 mb-2">
            🍄 Mushroom Clicker
          </h3>
          <div className="text-2xl font-bold text-mushroom-600 mb-3">
            {clickerGame.score.toLocaleString()} points
          </div>
          <div className="relative inline-block">
            <button
              onClick={handleMushroomClick}
              className={`text-6xl hover:scale-110 active:scale-95 transition-transform cursor-pointer select-none ${
                clickAnimation ? 'animate-mushroom-grow' : ''
              } ${autoClickerActive ? 'animate-glow' : ''}`}
            >
              🍄
            </button>
            
            {/* Floating points */}
            {floatingPoints.map(point => (
              <div
                key={point.id}
                className="absolute text-forest-600 font-bold pointer-events-none animate-bounce"
                style={{
                  left: point.x,
                  top: point.y,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                +{point.points}
              </div>
            ))}
          </div>
          <div className="text-sm text-gray-600 mt-2">
            Level {clickerGame.level} • x{clickerGame.multiplier} multiplier
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-mushroom-200">
      <div className="text-center mb-6">
        <h2 className="font-display text-2xl text-mushroom-700 mb-2">
          🍄 Mushroom Clicker Game
        </h2>
        <div className="text-3xl font-bold text-mushroom-600 mb-4">
          {clickerGame.score.toLocaleString()} points
        </div>
        
        {/* Main mushroom */}
        <div className="relative inline-block mb-4">
          <button
            onClick={handleMushroomClick}
            className={`text-8xl hover:scale-110 active:scale-95 transition-transform cursor-pointer select-none ${
              clickAnimation ? 'animate-mushroom-grow' : ''
            } ${autoClickerActive ? 'animate-glow' : ''}`}
          >
            🍄
          </button>
          
          {/* Floating points */}
          {floatingPoints.map(point => (
            <div
              key={point.id}
              className="absolute text-forest-600 font-bold text-xl pointer-events-none animate-bounce"
              style={{
                left: point.x,
                top: point.y,
                transform: 'translate(-50%, -100%)',
              }}
            >
              +{point.points}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="bg-mushroom-50 rounded-lg p-2">
            <div className="font-semibold text-mushroom-700">Level</div>
            <div className="text-lg">{clickerGame.level}</div>
          </div>
          <div className="bg-forest-50 rounded-lg p-2">
            <div className="font-semibold text-forest-700">Multiplier</div>
            <div className="text-lg">x{clickerGame.multiplier}</div>
          </div>
          <div className="bg-earth-50 rounded-lg p-2">
            <div className="font-semibold text-earth-700">Auto Clickers</div>
            <div className="text-lg">{clickerGame.autoClickers}</div>
          </div>
        </div>
      </div>

      {/* Upgrades */}
      <div className="mb-6">
        <h3 className="font-display text-lg text-mushroom-700 mb-3">🛒 Upgrades</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {clickerGame.upgrades
            .filter(upgrade => upgrade.unlocked)
            .map(upgrade => (
              <button
                key={upgrade.id}
                onClick={() => handleUpgradePurchase(upgrade.id)}
                disabled={upgrade.purchased || clickerGame.score < upgrade.cost}
                className={`p-3 rounded-lg border text-left transition-all ${
                  upgrade.purchased
                    ? 'bg-gray-100 border-gray-300 text-gray-500'
                    : clickerGame.score >= upgrade.cost
                    ? 'bg-mushroom-50 border-mushroom-300 hover:bg-mushroom-100 cursor-pointer'
                    : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-lg">{upgrade.icon}</span>
                  <span className="font-bold text-mushroom-600">
                    {upgrade.cost.toLocaleString()}
                  </span>
                </div>
                <div className="font-semibold text-sm">{upgrade.name}</div>
                <div className="text-xs text-gray-600">{upgrade.description}</div>
                {upgrade.purchased && (
                  <div className="text-xs text-green-600 mt-1">✅ Purchased</div>
                )}
              </button>
            ))}
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h3 className="font-display text-lg text-mushroom-700 mb-3">🏆 Achievements</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {clickerGame.achievements.map(achievement => (
            <div
              key={achievement.id}
              className={`p-2 rounded-lg border text-center text-xs ${
                achievement.unlocked
                  ? 'bg-forest-50 border-forest-300 text-forest-700'
                  : 'bg-gray-50 border-gray-200 text-gray-400'
              }`}
            >
              <div className="text-lg mb-1">{achievement.icon}</div>
              <div className="font-semibold">{achievement.name}</div>
              {achievement.unlocked && (
                <div className="text-forest-600">+{achievement.reward} pts</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(MushroomClicker);