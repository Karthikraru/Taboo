import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Gamepad2 } from 'lucide-react-native';

interface HomeScreenProps {
    onStartGame: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame }) => {
    return (
        <Animated.View
            entering={FadeIn.duration(800)}
            exiting={FadeOut.duration(500)}
            className="flex-1 w-full items-center justify-center"
        >
            <View className="items-center mb-16">
                <View className="mb-12 p-10 bg-white/10 rounded-[40px] border border-white/20 backdrop-blur-xl shadow-2xl rotate-3">
                    <Gamepad2 size={80} color="white" />
                </View>

                <Text className="text-7xl font-outfit-black text-white text-center tracking-tighter mb-2 shadow-sm drop-shadow-xl">
                    TABOO
                </Text>
                <Text className="text-4xl font-outfit-black text-blue-400 text-center tracking-[0.5em] uppercase w-full ml-2">
                    SWIPE
                </Text>
            </View>

            <TouchableOpacity
                onPress={onStartGame}
                activeOpacity={0.8}
                className="w-full max-w-sm py-6 rounded-3xl bg-emerald-500 border-b-[10px] border-emerald-700 border-4 border-t-white/20 border-x-white/20 shadow-emerald-900/40 active:border-b-4 active:translate-y-2 transition-all items-center justify-center"
                style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.4,
                    shadowRadius: 10,
                    elevation: 12
                }}
            >
                <Text className="text-3xl font-outfit-black uppercase tracking-widest text-center text-white text-shadow-sm">
                    Start Game
                </Text>
            </TouchableOpacity>

            <Text className="text-white/30 font-outfit-semibold mt-10 tracking-widest text-xs uppercase">
                Version 1.0.0
            </Text>
        </Animated.View>
    );
};
