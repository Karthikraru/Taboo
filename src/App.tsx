import { useGameState } from './hooks/useGameState';
import { GameContainer } from './components/GameContainer';
import { Timer } from './components/Timer';
import { CardStack } from './components/CardStack';
import { AnimatePresence, motion } from 'framer-motion';
import { Users } from 'lucide-react';

function App() {
  const { gameState, actions } = useGameState();
  const { currentTeam, scores, isTurnActive, isTimesUp, timeLeft, currentCard, remainingCards } = gameState;

  return (
    <GameContainer currentTeam={currentTeam}>
      {/* Header / Scores */}
      <div className="w-full max-w-lg px-6 py-8 flex justify-between items-center z-10">
        <div className={`p-4 rounded-2xl flex flex-col items-center w-24 transition-all ${currentTeam === 'BLUE' ? 'bg-white/20 scale-110 shadow-lg' : 'bg-black/20 opacity-70'}`}>
          <span className="text-xs font-bold uppercase tracking-widest mb-1">Blue</span>
          <span className="text-3xl font-black">{scores.BLUE}</span>
        </div>

        {/* Timer Display */}
        <div className="flex flex-col items-center">
          {isTurnActive && <Timer timeLeft={timeLeft} />}
          {!isTurnActive && !isTimesUp && remainingCards > 0 && (
            <div className="bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              <Users className="inline-block mr-2" size={16} />
              <span className="font-semibold text-sm">Next: {currentTeam} Team</span>
            </div>
          )}
        </div>

        <div className={`p-4 rounded-2xl flex flex-col items-center w-24 transition-all ${currentTeam === 'RED' ? 'bg-white/20 scale-110 shadow-lg' : 'bg-black/20 opacity-70'}`}>
          <span className="text-xs font-bold uppercase tracking-widest mb-1">Red</span>
          <span className="text-3xl font-black">{scores.RED}</span>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 w-full flex flex-col items-center justify-center relative px-4">
        <AnimatePresence mode="wait">
          {/* Start Turn State */}
          {!isTurnActive && !isTimesUp && remainingCards > 0 && (
            <motion.div
              key="start-screen"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center text-center max-w-xs"
            >
              <div className="mb-8 p-6 bg-white/10 rounded-full backdrop-blur-lg border border-white/20">
                <Users size={48} className="text-white" />
              </div>
              <h1 className="text-4xl font-black mb-4 tracking-tighter shadow-sm text-shadow">
                {currentTeam} TEAM
              </h1>
              <p className="text-white/80 mb-8 text-lg">
                Pass the phone to the {currentTeam.toLowerCase()} team player.
              </p>
              <button
                onClick={actions.startTurn}
                className="bg-white text-blue-600 hover:scale-105 active:scale-95 transition-all text-xl font-bold py-4 px-12 rounded-full shadow-xl uppercase tracking-wider relative overflow-hidden group"
              >
                <span className={`absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity ${currentTeam === 'BLUE' ? 'bg-blue-200' : 'bg-red-200'}`}></span>
                Start Turn
              </button>
              <p className="mt-8 text-white/50 text-sm font-medium">Swipe Up for Correct • Swipe Down to Skip</p>
            </motion.div>
          )}

          {/* Turn Active State */}
          {isTurnActive && (
            <div className="w-full flex justify-center">
              <CardStack
                currentCard={currentCard}
                onSwipe={actions.handleSwipe}
                disabled={isTimesUp}
              />
            </div>
          )}

          {/* Time's Up State */}
          {isTimesUp && (
            <motion.div
              key="times-up"
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-black/80 z-50 backdrop-blur-sm"
            >
              <div className="text-center">
                <h1 className="text-6xl font-black text-white mb-2 tracking-tighter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">TIME'S UP!</h1>
                <p className="text-2xl text-white/80 font-bold">Switching Teams...</p>
              </div>
            </motion.div>
          )}

          {/* Game Over State */}
          {remainingCards === 0 && !currentCard && (
            <motion.div className="text-center p-8 bg-white/10 rounded-3xl backdrop-blur-md border border-white/20">
              <h1 className="text-5xl font-black mb-8">GAME OVER</h1>
              <div className="flex gap-12 justify-center mb-8">
                <div className="flex flex-col items-center">
                  <span className="text-blue-400 font-bold text-xl uppercase mb-2">Blue</span>
                  <span className="text-6xl font-black">{scores.BLUE}</span>
                </div>
                <div className="w-px bg-white/20"></div>
                <div className="flex flex-col items-center">
                  <span className="text-red-400 font-bold text-xl uppercase mb-2">Red</span>
                  <span className="text-6xl font-black">{scores.RED}</span>
                </div>
              </div>

              <div className="text-2xl font-bold mb-8">
                {scores.BLUE > scores.RED ? "BLUE TEAM WINS! 🏆" : scores.RED > scores.BLUE ? "RED TEAM WINS! 🏆" : "IT'S A TIE!"}
              </div>

              <button
                onClick={() => window.location.reload()}
                className="bg-white text-black font-bold py-3 px-8 rounded-full hover:scale-105 active:scale-95 transition-transform"
              >
                Play Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameContainer>
  );
}

export default App;
