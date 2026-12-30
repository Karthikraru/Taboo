import { useState, useCallback, useEffect } from 'react';
import type { Team, Card } from '../types';
import { TURN_DURATION_SECONDS } from '../types';
import { useGameTimer } from './useGameTimer';
import { SAMPLE_CARDS } from '../data/cards';

// Fisher-Yates shuffle
const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const useGameState = () => {
    // Game State
    const [currentTeam, setCurrentTeam] = useState<Team>('BLUE');
    const [scores, setScores] = useState({ BLUE: 0, RED: 0 });
    const [isTurnActive, setIsTurnActive] = useState(false);
    const [isTimesUp, setIsTimesUp] = useState(false);

    // Card Management
    const [deck, setDeck] = useState<Card[]>([]);
    const [currentCard, setCurrentCard] = useState<Card | null>(null);

    // Initialize Deck
    useEffect(() => {
        setDeck(shuffleArray(SAMPLE_CARDS));
    }, []);

    // Timer Integration
    const handleTimeExpire = useCallback(() => {
        setIsTurnActive(false);
        setIsTimesUp(true);
        // Automatically switch teams after a short delay is handled in UI or here?
        // Requirement: "Show overlay... Fade out after 1-2 seconds... Automatically switch teams"
        // We'll expose a method to switch turn, and let the UI trigger it or timeout.
        // For safety, let's auto-switch turn state logic here after delay or wait for UI acknowledgment.
        // Better: Just set TimesUp state, and let UI show overlay which then calls `endTurn`.
        setTimeout(() => {
            endTurn();
        }, 2000);
    }, []);

    const { timeLeft, startTimer, resetTimer } = useGameTimer(
        TURN_DURATION_SECONDS,
        handleTimeExpire
    );

    const startTurn = useCallback(() => {
        setIsTimesUp(false);
        setIsTurnActive(true);
        resetTimer(); // Ensure timer is at fresh start

        // Pick next card if none
        if (!currentCard && deck.length > 0) {
            const nextCard = deck[0];
            setDeck(prev => prev.slice(1));
            setCurrentCard(nextCard);
        } else if (deck.length === 0 && !currentCard) {
            // Game Over logic potentially
            console.log("No more cards");
        }

        startTimer();
    }, [deck, currentCard, resetTimer, startTimer]);

    const endTurn = useCallback(() => {
        setIsTurnActive(false);
        setIsTimesUp(false);
        resetTimer(); // Reset timer for next team
        setCurrentTeam(prev => prev === 'BLUE' ? 'RED' : 'BLUE');

        // Discard current card (it's gone if time ran out or passed)
        // Actually, if time ran out, we should probably just discard it.
        // If we want to keep it in deck, we'd need different logic. Required: "Current card is discarded"
        setCurrentCard(null);

        // Prepare next card immediately or wait for start?
        // Usually wait for start so they don't see it early.
        // But we need to ensure deck has cards.
    }, [resetTimer]);

    const handleSwipe = useCallback((direction: 'UP' | 'DOWN') => {
        if (!isTurnActive || isTimesUp) return;

        if (direction === 'UP') {
            // Correct!
            setScores(prev => ({
                ...prev,
                [currentTeam]: prev[currentTeam] + 1
            }));
        } else {
            // Skip / Taboo'd (if implementing checking, but for now Swipe Down = Skip as per prompt)
            // Prompt says: Swipe down -> skip
        }

        // Next Card
        if (deck.length > 0) {
            const nextCard = deck[0];
            setDeck(prev => prev.slice(1));
            setCurrentCard(nextCard);
        } else {
            setCurrentCard(null);
            // End game?
        }
    }, [isTurnActive, isTimesUp, currentTeam, deck, scores]);

    return {
        gameState: {
            currentTeam,
            scores,
            isTurnActive,
            isTimesUp,
            timeLeft,
            currentCard,
            remainingCards: deck.length
        },
        actions: {
            startTurn,
            endTurn, // Manual end if needed
            handleSwipe
        }
    };
};
