import React from 'react';
import { Timer as TimerIcon } from 'lucide-react';

interface TimerProps {
    timeLeft: number;
}

export const Timer: React.FC<TimerProps> = ({ timeLeft }) => {
    const isWarning = timeLeft <= 10;

    return (
        <div className="flex flex-col items-center justify-center p-4">
            <div className={`flex items-center gap-2 text-4xl font-bold transition-colors ${isWarning ? 'text-red-300 animate-pulse' : 'text-white'}`}>
                <TimerIcon size={32} />
                <span>{timeLeft}s</span>
            </div>
        </div>
    );
};
