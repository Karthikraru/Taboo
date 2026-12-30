import { useState, useCallback, useEffect, useRef } from 'react';
import type { Team, Card } from '../types';
import { TURN_DURATION_SECONDS } from '../types';
import { useGameTimer } from './useGameTimer';
import { SAMPLE_CARDS } from '../data/cards';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const turnEndSoundAsset = require('../../assets/turn_ended.mp3');

// Fisher-Yates shuffle
const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

// Deck persisted across app restarts: words never repeat until every
// card has been seen, then the cycle resets.
const USED_KEY = 'taboo.usedWords.v1';
let usedWords = new Set<string>();
let sessionDeck: Card[] = shuffleArray(SAMPLE_CARDS);

const notifyDeckExhausted = () => {
    Alert.alert(
        'All words used! 🎉',
        `You've gone through all ${SAMPLE_CARDS.length} words. The deck will now reshuffle and start over.`,
        [{ text: 'OK' }],
    );
};

const persistUsed = () => {
    AsyncStorage.setItem(USED_KEY, JSON.stringify([...usedWords]))
        .catch(err => console.log('Error saving used words', err));
};

const resetCycle = () => {
    notifyDeckExhausted();
    usedWords = new Set();
    sessionDeck = shuffleArray(SAMPLE_CARDS);
    persistUsed();
};

const rebuildDeck = () => {
    sessionDeck = shuffleArray(SAMPLE_CARDS.filter(c => !usedWords.has(c.word)));
    if (sessionDeck.length === 0) resetCycle();
};

const deckReady = AsyncStorage.getItem(USED_KEY)
    .then(raw => {
        // Only keep words that still exist in the current deck
        const valid = new Set(SAMPLE_CARDS.map(c => c.word));
        if (raw) usedWords = new Set((JSON.parse(raw) as string[]).filter(w => valid.has(w)));
        rebuildDeck();
    })
    .catch(err => console.log('Error loading used words', err));

const drawCard = (): Card => {
    if (sessionDeck.length === 0) resetCycle();
    const card = sessionDeck.pop()!;
    usedWords.add(card.word);
    persistUsed();
    return card;
};

export const TEAMS: Team[] = ['BLUE', 'RED', 'GREEN'];
const EMPTY_SCORES: Record<Team, number> = { BLUE: 0, RED: 0, GREEN: 0 };
const nextTeam = (t: Team): Team => TEAMS[(TEAMS.indexOf(t) + 1) % TEAMS.length];

export const useGameState = () => {
    // Game State
    const [currentTeam, setCurrentTeam] = useState<Team>('BLUE');
    const [scores, setScores] = useState<Record<Team, number>>(EMPTY_SCORES);
    const [roundScore, setRoundScore] = useState(0);
    const [lastRound, setLastRound] = useState<{ team: Team; points: number } | null>(null);
    const teamRef = useRef(currentTeam);
    teamRef.current = currentTeam;
    const roundScoreRef = useRef(roundScore);
    roundScoreRef.current = roundScore;
    const [isTurnActive, setIsTurnActive] = useState(false);
    const [isTimesUp, setIsTimesUp] = useState(false);
    const [isGameOver, setIsGameOver] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);

    // Card Management
    const [deck, setDeck] = useState<Card[]>([]);
    const [currentCard, setCurrentCard] = useState<Card | null>(null);

    // Audio Player
    const player = useAudioPlayer(turnEndSoundAsset);

    const playTimeUpSound = useCallback(async () => {
        try {
            player.pause();
            await player.seekTo(0);
            player.play();
        } catch (error) {
            console.log("Error playing sound", error);
        }
    }, [player]);

    useEffect(() => {
        setDeck(sessionDeck);
        deckReady.then(() => setDeck([...sessionDeck]));

        setAudioModeAsync({
            playsInSilentMode: true,
        }).catch(err => console.log('Error setting audio mode', err));
    }, []);

    // Timer Integration
    const handleTimeExpire = useCallback(() => {
        setIsTurnActive(false);
        setIsTimesUp(true);
        playTimeUpSound();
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
        setRoundScore(0);
        resetTimer();

        if (!currentCard) {
            setCurrentCard(drawCard());
            setDeck([...sessionDeck]);
        }

        startTimer();
    }, [currentCard, resetTimer, startTimer]);

    const endTurn = useCallback(() => {
        setIsTurnActive(false);
        setIsTimesUp(false);
        resetTimer();
        setLastRound({ team: teamRef.current, points: roundScoreRef.current });
        setCurrentTeam(prev => nextTeam(prev));
        setCurrentCard(null);
    }, [resetTimer]);

    const handleSwipe = useCallback((direction: 'UP' | 'DOWN') => {
        if (!isTurnActive || isTimesUp) return;

        if (direction === 'UP') {
            setRoundScore(p => p + 1);
            setScores(prev => ({
                ...prev,
                [currentTeam]: prev[currentTeam] + 1
            }));
        }

        // Next Card
        setCurrentCard(drawCard());
        setDeck([...sessionDeck]);
    }, [isTurnActive, isTimesUp, currentTeam]);

    const startGame = useCallback(() => {
        setIsGameStarted(true);
        setIsGameOver(false);
        setScores(EMPTY_SCORES);
        setLastRound(null);
        setDeck([...sessionDeck]);
        setCurrentTeam('BLUE');
    }, []);

    const endGame = useCallback(() => {
        setIsGameOver(true);
        setIsTurnActive(false);
        setIsTimesUp(false);
    }, []);

    const resetGame = useCallback(() => {
        setIsGameStarted(false);
        setIsGameOver(false);
        setScores(EMPTY_SCORES);
        setCurrentTeam('BLUE');
        resetTimer();
    }, [resetTimer]);

    return {
        gameState: {
            currentTeam,
            scores,
            isTurnActive,
            isTimesUp,
            timeLeft,
            currentCard,
            roundScore,
            lastRound,
            remainingCards: deck.length,
            isGameStarted,
            isGameOver,
        },
        actions: {
            startTurn,
            endTurn,
            handleSwipe,
            startGame,
            endGame,
            resetGame,
            adjustScore: (team: Team, delta: number) =>
                setScores(prev => ({ ...prev, [team]: Math.max(0, prev[team] + delta) })),
        }
    };
};
