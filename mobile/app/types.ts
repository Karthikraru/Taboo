export type Team = 'BLUE' | 'RED' | 'GREEN';

export interface Card {
    id: string;
    word: string;
    tabooWords: string[];
}

export interface GameState {
    currentTeam: Team;
    blueScore: number;
    redScore: number;
    isTurnActive: boolean;
    isGameOver: boolean;
}

export const TURN_DURATION_SECONDS = 60;
