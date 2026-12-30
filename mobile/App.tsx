import './global.css';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { View, Text, TouchableOpacity } from 'react-native';
import { useGameState, TEAMS } from './app/hooks/useGameState';
import type { Team } from './app/types';
import { GameContainer } from './app/components/GameContainer';
import { Timer } from './app/components/Timer';
import { CardStack } from './app/components/CardStack';
import { HomeScreen } from './app/components/HomeScreen';
import { Users, Pencil, Check, Minus, Plus } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  useFonts,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_900Black,
} from '@expo-google-fonts/outfit';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync().catch(() => { });

const TEAM_STYLE: Record<Team, { button: string; panel: string; label: string; glow: string; dot: string; hex: string }> = {
  BLUE: { button: 'bg-blue-500 border-blue-700', panel: 'bg-blue-500/20 border-blue-400/30', label: 'text-blue-200', glow: 'shadow-blue-500/20', dot: 'bg-blue-400', hex: '#60a5fa' },
  RED: { button: 'bg-red-500 border-red-700', panel: 'bg-red-500/20 border-red-400/30', label: 'text-red-200', glow: 'shadow-red-500/20', dot: 'bg-red-400', hex: '#f87171' },
  GREEN: { button: 'bg-emerald-500 border-emerald-700', panel: 'bg-emerald-500/20 border-emerald-400/30', label: 'text-emerald-200', glow: 'shadow-emerald-500/20', dot: 'bg-emerald-400', hex: '#34d399' },
};

const winnerText = (scores: Record<Team, number>) => {
  const top = Math.max(...TEAMS.map(t => scores[t]));
  const leaders = TEAMS.filter(t => scores[t] === top);
  if (leaders.length === 1) return `${leaders[0]} WINS! 🏆`;
  if (leaders.length === TEAMS.length) return 'DRAW GAME!';
  return `${leaders.join(' & ')} TIE! 🤝`;
};

export default function App() {
  const { gameState, actions } = useGameState();
  const { currentTeam, scores, isTurnActive, isTimesUp, timeLeft, currentCard, remainingCards, isGameStarted, isGameOver, roundScore, lastRound } = gameState;
  const [isEditingScores, setIsEditingScores] = React.useState(false);
  const canEditScores = !isTurnActive && !isTimesUp && !isGameOver;
  const editing = isEditingScores && canEditScores;

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_900Black,
  });
  React.useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => { });
  }, [fontsLoaded]);

  const ScoreEditor = ({ team }: { team: Team }) => (
    <View className="flex-row items-center justify-between w-full mt-3 px-1">
      <TouchableOpacity
        onPress={() => actions.adjustScore(team, -1)}
        hitSlop={10}
        className="w-10 h-10 rounded-full bg-white/20 items-center justify-center active:bg-white/40"
      >
        <Minus size={16} color="white" />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => actions.adjustScore(team, 1)}
        hitSlop={10}
        className="w-10 h-10 rounded-full bg-white/20 items-center justify-center active:bg-white/40"
      >
        <Plus size={16} color="white" />
      </TouchableOpacity>
    </View>
  );

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <GameContainer currentTeam={currentTeam}>
          <StatusBar style="light" />
          <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, width: '100%', paddingHorizontal: 20, paddingVertical: 8 }}>

            {!isGameStarted ? (
              <HomeScreen onStartGame={actions.startGame} />
            ) : (
              <>
                <View className="w-full z-10 pt-2 min-h-[40px]">
                  {/* Header - Center Info - Next Team Indicator */}
                  <View className="items-center">
                    {!isTurnActive && !isTimesUp && !isGameOver && remainingCards > 0 && (
                      <View className="bg-white/10 px-4 py-2 rounded-full flex-row items-center">
                        <Users size={16} color="white" style={{ marginRight: 8 }} />
                        <Text className="font-outfit-semibold text-sm text-white">{currentTeam}'s Turn</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Main Game Area */}
                <View className="flex-1 w-full items-center relative">
                  {/* Loop Timer - Always visible above content */}
                  <View className="mt-2 mb-2 w-full items-center">
                    <View className="shadow-lg shadow-black/20">
                      <Timer timeLeft={timeLeft} />
                    </View>
                  </View>

                  {/* Middle content fills remaining space and centers */}
                  <View className="flex-1 w-full items-center justify-center">

                  {/* Start Turn State */}
                  {!isTurnActive && !isTimesUp && !isGameOver && remainingCards > 0 && (
                    <Animated.View entering={FadeIn.duration(500)} exiting={FadeOut.duration(300)} className="flex-col items-center text-center w-full max-w-sm mx-auto px-2">
                      <View className="mb-8 p-7 bg-white/10 rounded-[32px] border border-white/20 backdrop-blur-xl shadow-2xl">
                        <Users size={72} color="white" />
                      </View>
                      <Text className="text-6xl font-outfit-black mb-2 text-white text-center tracking-tight shadow-sm drop-shadow-md">
                        {currentTeam}
                      </Text>
                      <Text className="text-white/80 mb-10 text-2xl font-outfit-bold text-center tracking-widest uppercase">
                        It's Your Turn
                      </Text>
                      {lastRound && (
                        <View className="mb-8 px-5 py-2 rounded-full bg-black/25 border border-white/10">
                          <Text className="text-white/85 text-base font-outfit-semibold text-center">
                            Last round: {lastRound.team} got {lastRound.points} {lastRound.points === 1 ? 'point' : 'points'}
                          </Text>
                        </View>
                      )}

                      <TouchableOpacity
                        onPress={actions.startTurn}
                        activeOpacity={0.8}
                        className={`w-full py-5 rounded-3xl border-b-[10px] border-4 active:border-b-4 active:translate-y-2 transition-all mb-4 border-t-white/20 border-x-white/20 ${TEAM_STYLE[currentTeam].button}`}
                        style={{
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 10 },
                          shadowOpacity: 0.4,
                          shadowRadius: 10,
                          elevation: 12
                        }}
                      >
                        <Text className="text-3xl font-outfit-black uppercase tracking-widest text-center text-white text-shadow-sm">Start Round</Text>
                      </TouchableOpacity>

                      <Text className="mt-6 text-white/40 text-sm font-outfit-semibold tracking-wider">Swipe UP for Correct • DOWN to Skip</Text>
                    </Animated.View>
                  )}

                  {/* Turn Active State */}
                  {isTurnActive && (
                    <View className="w-full items-center justify-center z-20 flex-1">
                      <CardStack
                        currentCard={currentCard}
                        onSwipe={actions.handleSwipe}
                        disabled={isTimesUp}
                      />
                    </View>
                  )}

                  {/* Game Over State */}
                  {(isGameOver || (remainingCards === 0 && !currentCard)) && (
                    <Animated.View entering={FadeIn} className="items-center p-8 bg-white/10 rounded-[40px] border border-white/20 w-full backdrop-blur-md">
                      <Text className="text-5xl font-outfit-black mb-10 text-white text-center shadow-lg">GAME OVER</Text>
                      <View className="flex-row gap-3 justify-center mb-10 w-full">
                        {TEAMS.map(team => (
                          <View key={team} className={`flex-col items-center flex-1 py-5 rounded-3xl border ${TEAM_STYLE[team].panel}`}>
                            <Text className={`font-outfit-bold text-sm uppercase mb-2 tracking-widest ${TEAM_STYLE[team].label}`}>{team}</Text>
                            <Text className="text-5xl font-outfit-black text-white">{scores[team]}</Text>
                          </View>
                        ))}
                      </View>

                      <Text className="text-3xl font-outfit-black mb-10 text-white text-center leading-tight">
                        {winnerText(scores)}
                      </Text>

                      <TouchableOpacity
                        onPress={actions.resetGame}
                        activeOpacity={0.8}
                        className="w-full py-4 rounded-xl bg-white/20 border border-white/30 backdrop-blur-md active:bg-white/30"
                      >
                        <Text className="text-lg font-outfit-bold uppercase tracking-widest text-center text-white">Return to Home</Text>
                      </TouchableOpacity>
                    </Animated.View>
                  )}

                  </View>

                  {/* Scores Row - Bottom of the safe area */}
                  <View className="mt-4 mb-2 w-full items-center gap-3">
                    {canEditScores && (
                      <View className="w-full flex-row justify-end">
                        <TouchableOpacity
                          onPress={() => setIsEditingScores(e => !e)}
                          hitSlop={10}
                          accessibilityLabel={editing ? 'Done editing scores' : 'Edit scores'}
                          className={`h-8 px-3 rounded-full flex-row items-center justify-center border ${editing ? 'bg-emerald-500 border-emerald-300' : 'bg-white/10 border-white/20'}`}
                        >
                          {editing ? <Check size={15} color="white" /> : <Pencil size={13} color="white" />}
                          <Text className="text-white text-xs font-outfit-semibold ml-1.5 uppercase tracking-wider">{editing ? 'Done' : 'Edit'}</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                    <View className="flex-row justify-between items-stretch w-full gap-2">
                      {TEAMS.map(team => (
                        <View key={team} className={`flex-1 py-3 px-2 rounded-[22px] flex-col items-center border transition-all duration-300 ${currentTeam === team || editing
                            ? `bg-white/15 border-white/30 backdrop-blur-lg scale-105 shadow-xl ${TEAM_STYLE[team].glow}`
                            : 'bg-black/20 border-white/5 opacity-60 scale-95'
                          }`}>
                          <View className={`w-2 h-2 rounded-full mb-1 ${TEAM_STYLE[team].dot}`} />
                          <Text className="text-[10px] font-outfit-black uppercase text-white/60 mb-1 tracking-widest">{team}</Text>
                          <Text className="text-3xl font-outfit-black text-white tracking-tight">{scores[team]}</Text>
                          {editing && <ScoreEditor team={team} />}
                        </View>
                      ))}
                    </View>

                    {/* End Game Button - Below Scores */}
                    {!isTurnActive && !isTimesUp && !isGameOver && (
                      <TouchableOpacity
                        onPress={actions.endGame}
                        activeOpacity={0.8}
                        className="w-full max-w-[200px] py-3 rounded-2xl bg-neutral-600 border-b-[6px] border-neutral-800 border-2 border-t-white/10 border-x-white/10 active:border-b-2 active:translate-y-1 transition-all"
                        style={{
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.4,
                          shadowRadius: 6,
                          elevation: 8
                        }}
                      >
                        <Text className="text-sm font-outfit-black uppercase tracking-widest text-center text-white/90 text-shadow-sm">End Game</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </>
            )}
          </SafeAreaView>

          {/* Time's Up State - Overlay outside safe area but with internal padding */}
          {isTimesUp && (
            <Animated.View entering={FadeIn} exiting={FadeOut} className="absolute inset-0 z-50 w-full h-full">
              <View className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
              <SafeAreaView className="flex-1 items-center justify-center relative w-full h-full">
                <View className="items-center z-10 p-8 w-full">
                  <Text className="text-7xl font-outfit-black text-white mb-4 text-center tracking-tighter shadow-red-500/50 shadow-2xl">TIME'S UP</Text>
                  <Text className="text-2xl text-white/70 font-outfit-semibold text-center uppercase tracking-widest mb-2">{currentTeam} scored</Text>
                  <Text className="text-8xl font-outfit-black text-center mb-6" style={{ color: TEAM_STYLE[currentTeam].hex }}>{roundScore}</Text>
                  <Text className="text-2xl text-white/50 font-outfit-medium text-center">Pass the device</Text>
                </View>
              </SafeAreaView>
            </Animated.View>
          )}
        </GameContainer>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
