// Minigame Types
export interface MushroomClickerGame {
  score: number;
  level: number;
  multiplier: number;
  autoClickers: number;
  upgrades: ClickerUpgrade[];
  achievements: Achievement[];
}

export interface ClickerUpgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  effect: number;
  type: 'multiplier' | 'auto' | 'special';
  icon: string;
  unlocked: boolean;
  purchased: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  reward: number;
  condition: {
    type: 'clicks' | 'score' | 'level' | 'bookings';
    target: number;
  };
}

export interface MemoryCard {
  id: string;
  image: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface MemoryGameState {
  cards: MemoryCard[];
  flippedCards: string[];
  matchedPairs: number;
  moves: number;
  timeElapsed: number;
  gameStatus: 'idle' | 'playing' | 'completed';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface PuzzlePiece {
  id: string;
  x: number;
  y: number;
  correctX: number;
  correctY: number;
  image: string;
  isPlaced: boolean;
}

export interface PuzzleGameState {
  pieces: PuzzlePiece[];
  completedPieces: number;
  totalPieces: number;
  timeElapsed: number;
  gameStatus: 'idle' | 'playing' | 'completed';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: 'mushroom' | 'nature' | 'travel' | 'general';
}

export interface QuizGameState {
  questions: QuizQuestion[];
  currentQuestion: number;
  score: number;
  answers: number[];
  timeRemaining: number;
  gameStatus: 'idle' | 'playing' | 'completed';
}

export interface GameStats {
  totalGamesPlayed: number;
  totalScore: number;
  favoriteGame: string;
  achievements: string[];
  streaks: {
    current: number;
    longest: number;
  };
}

export interface LeaderboardEntry {
  userId: number;
  username: string;
  score: number;
  game: string;
  date: string;
  rank: number;
}