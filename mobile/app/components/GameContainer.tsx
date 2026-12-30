import React from 'react';
import { View } from 'react-native';
import type { Team } from '../types';
import { LinearGradient } from 'expo-linear-gradient';

interface GameContainerProps {
    currentTeam: Team;
    children: React.ReactNode;
}

export const GameContainer: React.FC<GameContainerProps> = ({ currentTeam, children }) => {
    const getGradientColors = (): [string, string, ...string[]] => {
        switch (currentTeam) {
            case 'BLUE': return ['#1e3a8a', '#3b82f6']; // Deep Blue to Blue 500
            case 'RED': return ['#7f1d1d', '#ef4444']; // Deep Red to Red 500
            case 'GREEN': return ['#064e3b', '#10b981']; // Deep Emerald to Emerald 500
            default: return ['#171717', '#404040'];
        }
    };

    return (
        <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, width: '100%', height: '100%' }}
        >
            <View className="flex-1 w-full h-full flex-col items-center overflow-hidden">
                {children}
            </View>
        </LinearGradient>
    );
};
