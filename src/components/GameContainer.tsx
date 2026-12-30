import React from 'react';
import type { Team } from '../types';

interface GameContainerProps {
    currentTeam: Team;
    children: React.ReactNode;
}

export const GameContainer: React.FC<GameContainerProps> = ({ currentTeam, children }) => {
    const getBgColor = () => {
        switch (currentTeam) {
            case 'BLUE': return 'bg-blue-600';
            case 'RED': return 'bg-red-600';
            default: return 'bg-neutral-900';
        }
    };

    return (
        <div className={`w-full h-screen ${getBgColor()} transition-colors duration-500 ease-in-out flex flex-col items-center overflow-hidden`}>
            {children}
        </div>
    );
};
