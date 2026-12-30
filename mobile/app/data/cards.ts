import type { Card } from '../types';
import { CORE_CARDS_RAW } from './coreCards';
import { BOLLYWOOD_AND_MILLENNIAL_RAW } from './bollywoodMillennialCards';

// Format of each raw line: 'WORD|TABOO1,TABOO2,...'
const parse = (line: string): [string, string[]] => {
    const [word, taboo] = line.split('|');
    return [word.trim(), taboo.split(',').map(t => t.trim())];
};

// Dedupe by word (and dedupe taboo words within a card)
const seen = new Set<string>();
export const SAMPLE_CARDS: Card[] = [...CORE_CARDS_RAW, ...BOLLYWOOD_AND_MILLENNIAL_RAW]
    .map(parse)
    .filter(([word]) => !seen.has(word) && !!seen.add(word))
    .map(([word, tabooWords], i) => ({
        id: String(i + 1),
        word,
        tabooWords: [...new Set(tabooWords)],
    }));
