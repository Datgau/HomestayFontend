import React, { useCallback, useState, useMemo } from 'react';
import { gameStore } from '../../stores/gameStore';
import { useInterval } from '../../utils/performance';

interface MemoryGameProps {
  compact?: boolean;
  onGameComplete?: (score: number) => void;
}

const MemoryGame: React.FC<MemoryGameProps> = ({ 
  compact = false, 
  onGameComplete 
}) => {
  const { memoryGame, setMemoryGame, resetMemoryGame } = gameStore();
  const [gameTimer, setGameTimer] = useState(0);
  const gameImages = useMemo(() => [
    '🍄', '🌿', '🦋', '🌸', '🍃', '🐛', '🌺', '🌻',
    '🐝', '🌷', '🦗', '🌼', '🐞', '🌹', '🕷️', '🌾'
  ], []);

  // Timer for active games
  useInterval(() => {
    if (memoryGame.gameStatus === 'playing') {
      setGameTimer(prev => prev + 1);
      setMemoryGame({ timeElapsed: gameTimer + 1 });
    }
  }, memoryGame.gameStatus === 'playing' ? 1000 : null);

  // Initialize game
  const initializeGame = useCallback((difficulty: 'easy' | 'medium' | 'hard') => {
    const pairCounts = { easy: 6, medium: 8, hard: 12 };
    const pairCount = pairCounts[difficulty];
    
    const selectedImages = gameImages.slice(0, pairCount);
    const cardPairs = [...selectedImages, ...selectedImages];
    
    // Shuffle cards
    const shuffledCards = cardPairs
      .map((image, index) => ({
        id: `card-${index}`,
        image,
        isFlipped: false,
        isMatched: false,
      }))
      .sort(() => Math.random() - 0.5);

    setMemoryGame({
      cards: shuffledCards,
      flippedCards: [],
      matchedPairs: 0,
      moves: 0,
      timeElapsed: 0,
      gameStatus: 'playing',
      difficulty,
    });
    
    setGameTimer(0);
  }, [gameImages, setMemoryGame]);

  // Handle card click
  const handleCardClick = useCallback((cardId: string) => {
    if (memoryGame.gameStatus !== 'playing') return;
    
    const card = memoryGame.cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    
    const newFlippedCards = [...memoryGame.flippedCards, cardId];
    const updatedCards = memoryGame.cards.map(c =>
      c.id === cardId ? { ...c, isFlipped: true } : c
    );

    setMemoryGame({
      cards: updatedCards,
      flippedCards: newFlippedCards,
      moves: memoryGame.moves + 1,
    });
    if (newFlippedCards.length === 2) {
      const [firstCardId, secondCardId] = newFlippedCards;
      const firstCard = updatedCards.find(c => c.id === firstCardId);
      const secondCard = updatedCards.find(c => c.id === secondCardId);

      setTimeout(() => {
        if (firstCard?.image === secondCard?.image) {
          const matchedCards = updatedCards.map(c =>
            c.id === firstCardId || c.id === secondCardId
              ? { ...c, isMatched: true }
              : c
          );
          
          const newMatchedPairs = memoryGame.matchedPairs + 1;
          const totalPairs = memoryGame.cards.length / 2;
          
          setMemoryGame({
            cards: matchedCards,
            flippedCards: [],
            matchedPairs: newMatchedPairs,
          });

          // Check if game is complete
          if (newMatchedPairs === totalPairs) {
            setMemoryGame({ gameStatus: 'completed' });
            const score = Math.max(1000 - memoryGame.moves * 10 - memoryGame.timeElapsed, 100);
            onGameComplete?.(score);
          }
        } else {
          // No match - flip cards back
          const flippedBackCards = updatedCards.map(c =>
            c.id === firstCardId || c.id === secondCardId
              ? { ...c, isFlipped: false }
              : c
          );
          
          setMemoryGame({
            cards: flippedBackCards,
            flippedCards: [],
          });
        }
      }, 1000);
    }
  }, [memoryGame, setMemoryGame, onGameComplete]);

  // Reset game
  const handleReset = useCallback(() => {
    resetMemoryGame();
    setGameTimer(0);
  }, [resetMemoryGame]);

  if (compact) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-mushroom-200">
        <div className="text-center">
          <h3 className="font-display text-lg text-mushroom-700 mb-2">
            🧠 Memory Game
          </h3>
          
          {memoryGame.gameStatus === 'idle' ? (
            <div>
              <p className="text-sm text-gray-600 mb-3">
                Match pairs of nature elements!
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => initializeGame('easy')}
                  className="w-full px-3 py-2 bg-forest-500 text-white rounded-lg hover:bg-forest-600 transition-colors text-sm"
                >
                  Easy (6 pairs)
                </button>
                <button
                  onClick={() => initializeGame('medium')}
                  className="w-full px-3 py-2 bg-mushroom-500 text-white rounded-lg hover:bg-mushroom-600 transition-colors text-sm"
                >
                  Medium (8 pairs)
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-sm text-gray-600 mb-2">
                Moves: {memoryGame.moves} | Time: {Math.floor(gameTimer / 60)}:{(gameTimer % 60).toString().padStart(2, '0')}
              </div>
              <div className="grid grid-cols-4 gap-1 mb-3">
                {memoryGame.cards.slice(0, 12).map(card => (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(card.id)}
                    className={`aspect-square text-lg rounded border-2 transition-all ${
                      card.isFlipped || card.isMatched
                        ? 'bg-white border-mushroom-300'
                        : 'bg-mushroom-100 border-mushroom-200 hover:bg-mushroom-200'
                    }`}
                  >
                    {card.isFlipped || card.isMatched ? card.image : '❓'}
                  </button>
                ))}
              </div>
              
              {memoryGame.gameStatus === 'completed' && (
                <div className="text-forest-600 font-semibold mb-2">
                  🎉 Completed!
                </div>
              )}
              
              <button
                onClick={handleReset}
                className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-mushroom-200">
      <div className="text-center mb-6">
        <h2 className="font-display text-2xl text-mushroom-700 mb-2">
          🧠 Memory Game
        </h2>
        <p className="text-gray-600">
          Match pairs of nature elements to test your memory!
        </p>
      </div>

      {memoryGame.gameStatus === 'idle' ? (
        <div className="text-center">
          <p className="text-gray-600 mb-6">
            Choose your difficulty level to start the game
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => initializeGame('easy')}
              className="p-4 bg-forest-100 hover:bg-forest-200 rounded-xl border border-forest-300 transition-colors"
            >
              <div className="text-2xl mb-2">🌱</div>
              <div className="font-semibold text-forest-700">Easy</div>
              <div className="text-sm text-forest-600">6 pairs</div>
            </button>
            <button
              onClick={() => initializeGame('medium')}
              className="p-4 bg-mushroom-100 hover:bg-mushroom-200 rounded-xl border border-mushroom-300 transition-colors"
            >
              <div className="text-2xl mb-2">🍄</div>
              <div className="font-semibold text-mushroom-700">Medium</div>
              <div className="text-sm text-mushroom-600">8 pairs</div>
            </button>
            <button
              onClick={() => initializeGame('hard')}
              className="p-4 bg-earth-100 hover:bg-earth-200 rounded-xl border border-earth-300 transition-colors"
            >
              <div className="text-2xl mb-2">🌳</div>
              <div className="font-semibold text-earth-700">Hard</div>
              <div className="text-sm text-earth-600">12 pairs</div>
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* Game Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-mushroom-50 rounded-lg p-3 text-center">
              <div className="font-semibold text-mushroom-700">Moves</div>
              <div className="text-xl">{memoryGame.moves}</div>
            </div>
            <div className="bg-forest-50 rounded-lg p-3 text-center">
              <div className="font-semibold text-forest-700">Time</div>
              <div className="text-xl">
                {Math.floor(gameTimer / 60)}:{(gameTimer % 60).toString().padStart(2, '0')}
              </div>
            </div>
            <div className="bg-earth-50 rounded-lg p-3 text-center">
              <div className="font-semibold text-earth-700">Pairs</div>
              <div className="text-xl">
                {memoryGame.matchedPairs}/{memoryGame.cards.length / 2}
              </div>
            </div>
          </div>

          {/* Game Board */}
          <div className={`grid gap-3 mb-6 ${
            memoryGame.difficulty === 'easy' ? 'grid-cols-4' :
            memoryGame.difficulty === 'medium' ? 'grid-cols-4' :
            'grid-cols-6'
          }`}>
            {memoryGame.cards.map(card => (
              <button
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                disabled={card.isFlipped || card.isMatched || memoryGame.flippedCards.length >= 2}
                className={`aspect-square text-2xl sm:text-3xl rounded-xl border-2 transition-all transform hover:scale-105 ${
                  card.isFlipped || card.isMatched
                    ? 'bg-white border-mushroom-300 shadow-md'
                    : 'bg-mushroom-100 border-mushroom-200 hover:bg-mushroom-200 cursor-pointer'
                } ${card.isMatched ? 'ring-2 ring-forest-400' : ''}`}
              >
                {card.isFlipped || card.isMatched ? card.image : '❓'}
              </button>
            ))}
          </div>

          {/* Game Complete */}
          {memoryGame.gameStatus === 'completed' && (
            <div className="text-center mb-4 p-4 bg-forest-50 rounded-xl border border-forest-200">
              <div className="text-2xl mb-2">🎉</div>
              <div className="font-display text-xl text-forest-700 mb-2">
                Congratulations!
              </div>
              <div className="text-forest-600">
                Completed in {memoryGame.moves} moves and {Math.floor(gameTimer / 60)}:{(gameTimer % 60).toString().padStart(2, '0')}
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="text-center">
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Reset Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(MemoryGame);