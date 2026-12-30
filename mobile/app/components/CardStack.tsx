import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS,
    withTiming,
    interpolate,
    Extrapolation
} from 'react-native-reanimated';
import type { Card } from '../types'; // Adjust path if needed
import { Check, X } from 'lucide-react-native';

interface CardStackProps {
    currentCard: Card | null;
    onSwipe: (direction: 'UP' | 'DOWN') => void;
    disabled: boolean;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CardStack: React.FC<CardStackProps> = ({ currentCard, onSwipe, disabled }) => {
    const translateY = useSharedValue(0);

    const context = useSharedValue({ y: 0 });

    const gesture = Gesture.Pan()
        .enabled(!disabled)
        .onStart(() => {
            context.value = { y: translateY.value };
        })
        .onUpdate((event) => {
            translateY.value = event.translationY + context.value.y;
        })
        .onEnd(() => {
            if (translateY.value < -100) {
                // Swipe Up
                translateY.value = withTiming(-SCREEN_HEIGHT, { duration: 200 }, () => {
                    runOnJS(onSwipe)('UP');
                    translateY.value = 0;
                });
            } else if (translateY.value > 100) {
                // Swipe Down
                translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 }, () => {
                    runOnJS(onSwipe)('DOWN');
                    translateY.value = 0;
                });
            } else {
                translateY.value = withSpring(0);
            }
        });

    const animatedStyle = useAnimatedStyle(() => {
        const rotate = interpolate(
            translateY.value,
            [-200, 200],
            [-10, 10],
            Extrapolation.CLAMP
        );
        return {
            transform: [
                { translateY: translateY.value },
                { rotate: `${rotate}deg` }
            ]
        };
    });

    const overlayStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            Math.abs(translateY.value),
            [0, 150],
            [0, 0.5],
            Extrapolation.CLAMP
        );
        const color = translateY.value < 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)';
        return {
            backgroundColor: color,
            opacity: opacity
        };
    });

    if (!currentCard) {
        return (
            <View className="flex-1 items-center justify-center h-96 w-full">
                <Text className="text-white opacity-50 text-xl font-outfit-semibold">Get Ready...</Text>
            </View>
        );
    }

    return (
        <View className="relative w-full max-w-md flex-1 max-h-[540px] my-2 items-center justify-center">
            <GestureDetector gesture={gesture}>
                <Animated.View style={[styles.card, animatedStyle]} className="bg-neutral-900 rounded-[32px] shadow-2xl overflow-hidden w-full h-full border-[6px] border-neutral-800">
                    <View className="flex-1 items-center justify-center p-8 bg-neutral-900 w-full h-full">
                        {/* Overlay Feedback */}
                        <Animated.View style={[StyleSheet.absoluteFill, overlayStyle]} pointerEvents="none" />

                        <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            className="text-5xl font-outfit-black mb-8 text-center uppercase tracking-widest text-white leading-tight px-4"
                        >
                            {currentCard.word}
                        </Text>

                        <View className="w-24 h-1.5 bg-neutral-700 mb-8 rounded-full" />

                        <View className="flex-col gap-3 w-full items-center">
                            {currentCard.tabooWords.map((word, index) => (
                                <View key={index} className="w-full max-w-[80%]">
                                    <View className="bg-neutral-800 py-3 px-4 rounded-xl border border-neutral-700 items-center">
                                        <Text className="text-lg font-outfit-bold text-neutral-400 text-center uppercase tracking-wide">
                                            {word}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        {/* Hints */}
                        {/* We can use opacity interpolation similar to overlay for icons if needed, keeping simple for now */}
                    </View>
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.34,
        shadowRadius: 6.27,
        elevation: 10,
    }
});
