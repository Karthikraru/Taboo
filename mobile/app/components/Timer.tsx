import React from 'react';
import { View, Text } from 'react-native';
import { Timer as TimerIcon } from 'lucide-react-native';

interface TimerProps {
    timeLeft: number;
}

export const Timer: React.FC<TimerProps> = ({ timeLeft }) => {
    const isWarning = timeLeft <= 10;

    return (
        <View className="flex-col items-center justify-center p-4">
            <View className={`flex-row items-center gap-2 ${isWarning ? 'opacity-80' : 'opacity-100'}`}>
                <TimerIcon size={32} color="white" />
                <Text className={`text-4xl font-outfit-bold text-white ${isWarning ? 'text-red-300' : 'text-white'}`}>
                    {timeLeft}s
                </Text>
            </View>
        </View>
    );
};
