import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { gameStore } from '../../stores/gameStore';
import { useInterval } from '../../utils/performance';

interface QuizGameProps {
  compact?: boolean;
  onGameComplete?: (score: number) => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ 
  compact = false, 
  onGameComplete 
}) => {
  const { quizGame, setQuizGame, resetQuizGame } = gameStore();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Quiz questions - nature and travel themed
  const allQuestions = useMemo(() => [
    {
      id: 'q1',
      question: 'Which mushroom is known as the "King of Mushrooms"?',
      options: ['Shiitake', 'Porcini', 'Chanterelle', 'Morel'],
      correctAnswer: 1,
      explanation: 'Porcini mushrooms are often called the "King of Mushrooms" due to their rich flavor and meaty texture.',
      category: 'mushroom' as const,
    },
    {
      id: 'q2',
      question: 'What is the best time to visit a forest for mushroom hunting?',
      options: ['Summer morning', 'After rain', 'Winter evening', 'During drought'],
      correctAnswer: 1,
      explanation: 'Mushrooms thrive in moist conditions, so after rain is the ideal time for mushroom hunting.',
      category: 'nature' as const,
    },
    {
      id: 'q3',
      question: 'Which country is famous for its mushroom-shaped houses?',
      options: ['Japan', 'Turkey', 'Iceland', 'New Zealand'],
      correctAnswer: 1,
      explanation: 'Turkey\'s Cappadocia region is famous for its fairy chimneys and mushroom-shaped rock formations.',
      category: 'travel' as const,
    },
    {
      id: 'q4',
      question: 'What do mushrooms primarily feed on?',
      options: ['Sunlight', 'Soil minerals', 'Decomposing matter', 'Water only'],
      correctAnswer: 2,
      explanation: 'Mushrooms are decomposers that feed on dead organic matter, breaking it down into nutrients.',
      category: 'nature' as const,
    },
    {
      id: 'q5',
      question: 'Which mushroom is commonly used in Asian cuisine?',
      options: ['Button mushroom', 'Shiitake', 'Portobello', 'Cremini'],
      correctAnswer: 1,
      explanation: 'Shiitake mushrooms are widely used in Asian cuisine for their umami flavor.',
      category: 'mushroom' as const,
    },
    {
      id: 'q6',
      question: 'What is the largest living organism on Earth?',
      options: ['Blue whale', 'Giant sequoia', 'Honey fungus', 'Coral reef'],
      correctAnswer: 2,
      explanation: 'The honey fungus (Armillaria ostoyae) in Oregon covers over 2,400 acres underground.',
      category: 'nature' as const,
    },
    {
      id: 'q7',
      question: 'Which season is best for forest homestay visits?',
      options: ['Spring', 'Summer', 'Autumn', 'All seasons'],
      correctAnswer: 3,
      explanation: 'Each season offers unique experiences, making forest homestays enjoyable year-round.',
      category: 'travel' as const,
    },
    {
      id: 'q8',
      question: 'What makes mushrooms glow in the dark?',
      options: ['Phosphorus', 'Luciferin', 'Chlorophyll', 'Calcium'],
      correctAnswer: 1,
      explanation: 'Bioluminescent mushrooms use luciferin, the same compound that makes fireflies glow.',
      category: 'mushroom' as const,
    },
  ], []);

  // Timer countdown
  useInterval(() => {
    if (quizGame.gameStatus === 'playing' && quizGame.timeRemaining > 0) {
      setQuizGame({ timeRemaining: quizGame.timeRemaining - 1 });
    } else if (quizGame.gameStatus === 'playing' && quizGame.timeRemaining === 0) {
      handleTimeUp();
    }
  }, quizGame.gameStatus === 'playing' && quizGame.timeRemaining > 0 ? 1000 : null);

  // Initialize game
  const initializeGame = useCallback(() => {
    const shuffledQuestions = [...allQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, compact ? 3 : 5);

    setQuizGame({
      questions: shuffledQuestions,
      currentQuestion: 0,
      score: 0,
      answers: [],
      timeRemaining: compact ? 15 : 30,
      gameStatus: 'playing',
    });
    
    setSelectedAnswer(null);
    setShowResult(false);
  }, [allQuestions, compact, setQuizGame]);

  // Handle answer selection
  const handleAnswerSelect = useCallback((answerIndex: number) => {
    if (showResult) return;
    setSelectedAnswer(answerIndex);
  }, [showResult]);

  // Submit answer
  const handleSubmitAnswer = useCallback(() => {
    if (selectedAnswer === null) return;

    const currentQ = quizGame.questions[quizGame.currentQuestion];
    const isCorrect = selectedAnswer === currentQ.correctAnswer;
    const newScore = isCorrect ? quizGame.score + 100 : quizGame.score;
    const newAnswers = [...quizGame.answers, selectedAnswer];

    setQuizGame({
      score: newScore,
      answers: newAnswers,
    });

    setShowResult(true);

    // Move to next question or end game
    setTimeout(() => {
      if (quizGame.currentQuestion < quizGame.questions.length - 1) {
        setQuizGame({
          currentQuestion: quizGame.currentQuestion + 1,
          timeRemaining: compact ? 15 : 30,
        });
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        // Game complete
        setQuizGame({ gameStatus: 'completed' });
        onGameComplete?.(newScore);
      }
    }, 2000);
  }, [selectedAnswer, quizGame, setQuizGame, onGameComplete, compact]);

  // Handle time up
  const handleTimeUp = useCallback(() => {
    if (selectedAnswer !== null) {
      handleSubmitAnswer();
    } else {
      // No answer selected, mark as wrong
      const newAnswers = [...quizGame.answers, -1];
      setQuizGame({
        answers: newAnswers,
        gameStatus: quizGame.currentQuestion < quizGame.questions.length - 1 ? 'playing' : 'completed',
      });

      if (quizGame.currentQuestion < quizGame.questions.length - 1) {
        setTimeout(() => {
          setQuizGame({
            currentQuestion: quizGame.currentQuestion + 1,
            timeRemaining: compact ? 15 : 30,
          });
        }, 1000);
      } else {
        onGameComplete?.(quizGame.score);
      }
    }
  }, [selectedAnswer, handleSubmitAnswer, quizGame, setQuizGame, onGameComplete, compact]);

  const currentQuestion = quizGame.questions[quizGame.currentQuestion];
  const progress = ((quizGame.currentQuestion + 1) / quizGame.questions.length) * 100;

  if (compact) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-mushroom-200">
        <div className="text-center">
          <h3 className="font-display text-lg text-mushroom-700 mb-2">
            🧠 Nature Quiz
          </h3>
          
          {quizGame.gameStatus === 'idle' ? (
            <div>
              <p className="text-sm text-gray-600 mb-3">
                Test your nature knowledge!
              </p>
              <button
                onClick={initializeGame}
                className="w-full px-4 py-2 bg-forest-500 text-white rounded-lg hover:bg-forest-600 transition-colors"
              >
                Start Quiz (3 questions)
              </button>
            </div>
          ) : quizGame.gameStatus === 'completed' ? (
            <div>
              <div className="text-2xl mb-2">🎉</div>
              <div className="font-semibold text-forest-700 mb-2">
                Quiz Complete!
              </div>
              <div className="text-lg font-bold text-mushroom-600 mb-3">
                Score: {quizGame.score}/{quizGame.questions.length * 100}
              </div>
              <button
                onClick={() => {
                  resetQuizGame();
                  setSelectedAnswer(null);
                  setShowResult(false);
                }}
                className="px-4 py-2 bg-mushroom-500 text-white rounded-lg hover:bg-mushroom-600 transition-colors"
              >
                Play Again
              </button>
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Q{quizGame.currentQuestion + 1}/{quizGame.questions.length}</span>
                <span>⏰ {quizGame.timeRemaining}s</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div 
                  className="bg-forest-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {currentQuestion && (
                <div>
                  <p className="text-sm font-semibold mb-3 text-left">
                    {currentQuestion.question}
                  </p>
                  
                  <div className="space-y-2 mb-3">
                    {currentQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(index)}
                        disabled={showResult}
                        className={`w-full p-2 text-left text-xs rounded border transition-all ${
                          selectedAnswer === index
                            ? showResult
                              ? index === currentQuestion.correctAnswer
                                ? 'bg-green-100 border-green-400 text-green-700'
                                : 'bg-red-100 border-red-400 text-red-700'
                              : 'bg-mushroom-100 border-mushroom-400'
                            : showResult && index === currentQuestion.correctAnswer
                            ? 'bg-green-100 border-green-400 text-green-700'
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  {!showResult && selectedAnswer !== null && (
                    <button
                      onClick={handleSubmitAnswer}
                      className="w-full px-3 py-2 bg-forest-500 text-white rounded text-sm hover:bg-forest-600 transition-colors"
                    >
                      Submit Answer
                    </button>
                  )}
                </div>
              )}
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
          🧠 Nature & Travel Quiz
        </h2>
        <p className="text-gray-600">
          Test your knowledge about nature, mushrooms, and travel!
        </p>
      </div>

      {quizGame.gameStatus === 'idle' ? (
        <div className="text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">🌿</div>
            <p className="text-gray-600 mb-6">
              Ready to challenge your knowledge about the natural world?
            </p>
          </div>
          <button
            onClick={initializeGame}
            className="px-8 py-3 bg-forest-500 text-white rounded-xl hover:bg-forest-600 transition-colors font-semibold text-lg"
          >
            Start Quiz (5 questions)
          </button>
        </div>
      ) : quizGame.gameStatus === 'completed' ? (
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="font-display text-2xl text-forest-700 mb-4">
            Quiz Complete!
          </h3>
          <div className="text-3xl font-bold text-mushroom-600 mb-6">
            Final Score: {quizGame.score}/{quizGame.questions.length * 100}
          </div>
          
          {/* Results breakdown */}
          <div className="bg-mushroom-50 rounded-xl p-4 mb-6">
            <h4 className="font-semibold text-mushroom-700 mb-3">Results:</h4>
            <div className="space-y-2">
              {quizGame.questions.map((question, index) => (
                <div key={question.id} className="flex items-center justify-between text-sm">
                  <span className="text-left flex-1">Q{index + 1}: {question.question.slice(0, 30)}...</span>
                  <span className={`font-semibold ${
                    quizGame.answers[index] === question.correctAnswer
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {quizGame.answers[index] === question.correctAnswer ? '✅' : '❌'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              resetQuizGame();
              setSelectedAnswer(null);
              setShowResult(false);
            }}
            className="px-6 py-3 bg-mushroom-500 text-white rounded-xl hover:bg-mushroom-600 transition-colors font-semibold"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div>
          {/* Game Header */}
          <div className="flex justify-between items-center mb-4">
            <div className="text-sm text-gray-600">
              Question {quizGame.currentQuestion + 1} of {quizGame.questions.length}
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Score: {quizGame.score}
              </div>
              <div className={`text-sm font-semibold ${
                quizGame.timeRemaining <= 5 ? 'text-red-600' : 'text-forest-600'
              }`}>
                ⏰ {quizGame.timeRemaining}s
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
            <div 
              className="bg-forest-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {currentQuestion && (
            <div>
              {/* Question */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-mushroom-700 mb-2">
                  {currentQuestion.question}
                </h3>
                <div className="text-sm text-gray-500 capitalize">
                  Category: {currentQuestion.category}
                </div>
              </div>

              {/* Answer Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                    className={`p-4 text-left rounded-xl border-2 transition-all transform hover:scale-105 ${
                      selectedAnswer === index
                        ? showResult
                          ? index === currentQuestion.correctAnswer
                            ? 'bg-green-100 border-green-400 text-green-700'
                            : 'bg-red-100 border-red-400 text-red-700'
                          : 'bg-mushroom-100 border-mushroom-400'
                        : showResult && index === currentQuestion.correctAnswer
                        ? 'bg-green-100 border-green-400 text-green-700'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100 cursor-pointer'
                    }`}
                  >
                    <div className="font-semibold">{String.fromCharCode(65 + index)}.</div>
                    <div>{option}</div>
                  </button>
                ))}
              </div>

              {/* Explanation */}
              {showResult && (
                <div className="bg-forest-50 rounded-xl p-4 mb-6 border border-forest-200">
                  <h4 className="font-semibold text-forest-700 mb-2">Explanation:</h4>
                  <p className="text-forest-600">{currentQuestion.explanation}</p>
                </div>
              )}

              {/* Submit Button */}
              {!showResult && selectedAnswer !== null && (
                <div className="text-center">
                  <button
                    onClick={handleSubmitAnswer}
                    className="px-8 py-3 bg-forest-500 text-white rounded-xl hover:bg-forest-600 transition-colors font-semibold"
                  >
                    Submit Answer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(QuizGame);