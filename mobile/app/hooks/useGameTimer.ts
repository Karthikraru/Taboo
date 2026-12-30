import { useState, useEffect, useRef, useCallback } from 'react';

export const useGameTimer = (initialTime: number, onTimeExpire: () => void) => {
    const [timeLeft, setTimeLeft] = useState(initialTime);
    const [isRunning, setIsRunning] = useState(false);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startTimer = useCallback(() => {
        if (!isRunning && timeLeft > 0) {
            setIsRunning(true);
        }
    }, [isRunning, timeLeft]);

    const pauseTimer = useCallback(() => {
        setIsRunning(false);
    }, []);

    const resetTimer = useCallback(() => {
        setIsRunning(false);
        setTimeLeft(initialTime);
    }, [initialTime]);

    const onExpireRef = useRef(onTimeExpire);
    onExpireRef.current = onTimeExpire;

    useEffect(() => {
        if (!isRunning) return;
        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => Math.max(prev - 1, 0));
        }, 1000);
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning]);

    useEffect(() => {
        if (isRunning && timeLeft === 0) {
            setIsRunning(false);
            onExpireRef.current();
        }
    }, [isRunning, timeLeft]);

    return { timeLeft, startTimer, resetTimer };
};
