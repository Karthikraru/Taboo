import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import type { Card } from '../types';
import { Check, X } from 'lucide-react';

interface CardStackProps {
    currentCard: Card | null;
    onSwipe: (direction: 'UP' | 'DOWN') => void;
    disabled: boolean;
}

export const CardStack: React.FC<CardStackProps> = ({ currentCard, onSwipe, disabled }) => {
    const [exitY, setExitY] = useState<number>(0);

    const y = useMotionValue(0);
    const rotate = useTransform(y, [-200, 200], [-30, 30]);
    const opacity = useTransform(y, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const background = useTransform(
        y,
        [-200, -50, 0, 50, 200],
        ['rgba(34, 197, 94, 0.2)', 'rgba(34, 197, 94, 0)', 'rgba(0,0,0,0)', 'rgba(239, 68, 68, 0)', 'rgba(239, 68, 68, 0.2)']
    );

    const handleDragEnd = (_event: PointerEvent, info: PanInfo) => {
        if (disabled) return;

        const threshold = 100;
        if (info.offset.y < -threshold) {
            // Swipe Up (Correct)
            setExitY(-1000);
            onSwipe('UP');
        } else if (info.offset.y > threshold) {
            // Swipe Down (Skip)
            setExitY(1000);
            onSwipe('DOWN');
        }
    };

    if (!currentCard) {
        return (
            <div className="flex items-center justify-center w-full h-96">
                <p className="text-white opacity-50 text-xl font-semibold">Get Ready...</p>
            </div>
        );
    }

    return (
        <div className="relative w-full max-w-sm h-[500px] flex items-center justify-center perspective-1000">
            <AnimatePresence>
                <motion.div
                    key={currentCard.id}
                    style={{ y, rotate, opacity, x: 0, zIndex: 10 }}
                    drag={disabled ? false : "y"}
                    dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                    dragElastic={0.6}
                    onDragEnd={handleDragEnd}
                    initial={{ scale: 0.9, opacity: 0, y: 50 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ y: exitY ? exitY : 200, opacity: 0, transition: { duration: 0.2 } }}
                    className="absolute w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col cursor-grab active:cursor-grabbing border-4 border-white"
                >
                    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-neutral-900 text-white w-full h-full relative">
                        {/* Overlay Feedback Colors */}
                        <motion.div
                            style={{ backgroundColor: background }}
                            className="absolute inset-0 pointer-events-none z-0"
                        />

                        <h2 className="text-4xl font-extrabold mb-8 text-center uppercase tracking-wider relative z-10 text-yellow-400 drop-shadow-md">
                            {currentCard.word}
                        </h2>

                        <div className="w-full h-0.5 bg-neutral-700 mb-8 rounded-full"></div>

                        <div className="flex flex-col gap-4 w-full relative z-10">
                            {currentCard.tabooWords.map((word, index) => (
                                <div key={index} className="text-xl font-medium text-neutral-400 text-center bg-neutral-800/50 py-2 rounded-lg border border-neutral-700/50">
                                    {word}
                                </div>
                            ))}
                        </div>

                        {/* Hints */}
                        <div className="absolute top-4 right-4 text-green-500 opacity-0 transition-opacity" style={{ opacity: y.get() < -50 ? 1 : 0 }}>
                            <Check size={32} />
                        </div>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-red-500 opacity-0 transition-opacity" style={{ opacity: y.get() > 50 ? 1 : 0 }}>
                            <X size={32} />
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
