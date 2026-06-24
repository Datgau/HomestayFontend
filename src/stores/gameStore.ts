import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  MushroomClickerGame, 
  MemoryGameState, 
  PuzzleGameState, 
  QuizGameState, 
  GameStats,
  Achievement,
  ClickerUpgrade 
} from '../types/game';

interface GameState {
  // Mushroom Clicker Game
  clickerGame: MushroomClickerGame;
  
  // Memory Game
  memoryGame: MemoryGameState;
  
  // Puzzle Game
  puzzleGame: PuzzleGameState;
  
  // Quiz Game
  quizGame: QuizGameState;
  
  // Overall Game Stats
  gameStats: GameStats;
  
  // Actions
  updateClickerScore: (points: number) => void;
  purchaseUpgrade: (upgradeId: string) => void;
  unlockAchievement: (achievementId: string) => void;
  resetClickerGame: () => void;
  
  setMemoryGame: (game: Partial<MemoryGameState>) => void;
  resetMemoryGame: () => void;
  
  setPuzzleGame: (game: Partial<PuzzleGameState>) => void;
  resetPuzzleGame: () => void;
  
  setQuizGame: (game: Partial<QuizGameState>) => void;
  resetQuizGame: () => void;
  
  updateGameStats: (stats: Partial<GameStats>) => void;
}

// Initial game data
const initialUpgrades: ClickerUpgrade[] = [
  {
    id: 'auto-clicker-1',
    name: 'Mushroom Fairy',
    description: 'A tiny fairy that clicks mushrooms for you',
    cost: 100,
    effect: 1,
    type: 'auto',
    icon: '🧚‍♀️',
    unlocked: true,
    purchased: false,
  },
  {
    id: 'multiplier-1',
    name: 'Magic Spores',
    description: 'Double your clicking power',
    cost: 250,
    effect: 2,
    type: 'multiplier',
    icon: '✨',
    unlocked: true,
    purchased: false,
  },
  {
    id: 'auto-clicker-2',
    name: 'Forest Guardian',
    description: 'A wise owl that helps gather mushrooms',
    cost: 500,
    effect: 5,
    type: 'auto',
    icon: '🦉',
    unlocked: false,
    purchased: false,
  },
];

const initialAchievements: Achievement[] = [
  {
    id: 'first-click',
    name: 'First Steps',
    description: 'Click your first mushroom',
    icon: '🍄',
    unlocked: false,
    reward: 10,
    condition: { type: 'clicks', target: 1 },
  },
  {
    id: 'hundred-clicks',
    name: 'Mushroom Enthusiast',
    description: 'Click 100 mushrooms',
    icon: '🏆',
    unlocked: false,
    reward: 50,
    condition: { type: 'clicks', target: 100 },
  },
  {
    id: 'first-booking',
    name: 'Welcome Guest',
    description: 'Make your first booking',
    icon: '🏠',
    unlocked: false,
    reward: 100,
    condition: { type: 'bookings', target: 1 },
  },
];

export const gameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Initial states
      clickerGame: {
        score: 0,
        level: 1,
        multiplier: 1,
        autoClickers: 0,
        upgrades: initialUpgrades,
        achievements: initialAchievements,
      },
      
      memoryGame: {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        timeElapsed: 0,
        gameStatus: 'idle',
        difficulty: 'easy',
      },
      
      puzzleGame: {
        pieces: [],
        completedPieces: 0,
        totalPieces: 0,
        timeElapsed: 0,
        gameStatus: 'idle',
        difficulty: 'easy',
      },
      
      quizGame: {
        questions: [],
        currentQuestion: 0,
        score: 0,
        answers: [],
        timeRemaining: 0,
        gameStatus: 'idle',
      },
      
      gameStats: {
        totalGamesPlayed: 0,
        totalScore: 0,
        favoriteGame: '',
        achievements: [],
        streaks: {
          current: 0,
          longest: 0,
        },
      },

      // Clicker Game Actions
      updateClickerScore: (points: number) => {
        set((state) => {
          const newScore = state.clickerGame.score + points;
          const newLevel = Math.floor(newScore / 1000) + 1;
          
          return {
            clickerGame: {
              ...state.clickerGame,
              score: newScore,
              level: newLevel,
            },
          };
        });
      },

      purchaseUpgrade: (upgradeId: string) => {
        set((state) => {
          const upgrade = state.clickerGame.upgrades.find(u => u.id === upgradeId);
          if (!upgrade || upgrade.purchased || state.clickerGame.score < upgrade.cost) {
            return state;
          }

          const updatedUpgrades = state.clickerGame.upgrades.map(u =>
            u.id === upgradeId ? { ...u, purchased: true } : u
          );

          let newMultiplier = state.clickerGame.multiplier;
          let newAutoClickers = state.clickerGame.autoClickers;

          if (upgrade.type === 'multiplier') {
            newMultiplier *= upgrade.effect;
          } else if (upgrade.type === 'auto') {
            newAutoClickers += upgrade.effect;
          }

          return {
            clickerGame: {
              ...state.clickerGame,
              score: state.clickerGame.score - upgrade.cost,
              multiplier: newMultiplier,
              autoClickers: newAutoClickers,
              upgrades: updatedUpgrades,
            },
          };
        });
      },

      unlockAchievement: (achievementId: string) => {
        set((state) => {
          const achievement = state.clickerGame.achievements.find(a => a.id === achievementId);
          if (!achievement || achievement.unlocked) {
            return state;
          }

          const updatedAchievements = state.clickerGame.achievements.map(a =>
            a.id === achievementId ? { ...a, unlocked: true } : a
          );

          return {
            clickerGame: {
              ...state.clickerGame,
              score: state.clickerGame.score + achievement.reward,
              achievements: updatedAchievements,
            },
            gameStats: {
              ...state.gameStats,
              achievements: [...state.gameStats.achievements, achievementId],
            },
          };
        });
      },

      resetClickerGame: () => {
        set((state) => ({
          clickerGame: {
            ...state.clickerGame,
            score: 0,
            level: 1,
            multiplier: 1,
            autoClickers: 0,
            upgrades: initialUpgrades,
          },
        }));
      },

      // Memory Game Actions
      setMemoryGame: (game: Partial<MemoryGameState>) => {
        set((state) => ({
          memoryGame: { ...state.memoryGame, ...game },
        }));
      },

      resetMemoryGame: () => {
        set((state) => ({
          memoryGame: {
            ...state.memoryGame,
            cards: [],
            flippedCards: [],
            matchedPairs: 0,
            moves: 0,
            timeElapsed: 0,
            gameStatus: 'idle',
          },
        }));
      },

      // Puzzle Game Actions
      setPuzzleGame: (game: Partial<PuzzleGameState>) => {
        set((state) => ({
          puzzleGame: { ...state.puzzleGame, ...game },
        }));
      },

      resetPuzzleGame: () => {
        set((state) => ({
          puzzleGame: {
            ...state.puzzleGame,
            pieces: [],
            completedPieces: 0,
            totalPieces: 0,
            timeElapsed: 0,
            gameStatus: 'idle',
          },
        }));
      },

      // Quiz Game Actions
      setQuizGame: (game: Partial<QuizGameState>) => {
        set((state) => ({
          quizGame: { ...state.quizGame, ...game },
        }));
      },

      resetQuizGame: () => {
        set((state) => ({
          quizGame: {
            ...state.quizGame,
            questions: [],
            currentQuestion: 0,
            score: 0,
            answers: [],
            timeRemaining: 0,
            gameStatus: 'idle',
          },
        }));
      },

      // Game Stats Actions
      updateGameStats: (stats: Partial<GameStats>) => {
        set((state) => ({
          gameStats: { ...state.gameStats, ...stats },
        }));
      },
    }),
    {
      name: 'mushroom-games',
    }
  )
);