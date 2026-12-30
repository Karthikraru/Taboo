# Taboo Swipe 🎴

A fast, swipe-based **Taboo** party game for iPhone and Android, built with Expo / React Native. Get your team to guess the word without saying any of the taboo words!

- 🔵🔴🟢 **3 teams**: Blue → Red → Green rotation
- 🃏 **1,000+ cards**: general knowledge, Chicago, brands, Bollywood, millennial pop culture
- 🔁 **No repeats**: every word is used once before the deck reshuffles, even if you close the app
- ⏱️ **60-second rounds** with a buzzer and a per-round score
- ✏️ **Score editing** between rounds

---

## 🚀 Getting Started

### Requirements
- [Node.js](https://nodejs.org/) **22.13+ or 24.3+** (LTS recommended)
- The **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- Your phone and computer on the **same Wi-Fi network**

### Run it

```bash
git clone https://github.com/Karthikraru/Taboo.git
cd Taboo/mobile
npm install
npx expo start
```

Scan the QR code:
- **iPhone**: open the Camera app and tap the banner
- **Android**: scan from inside Expo Go

> [!TIP]
> If the QR code won't connect (e.g. on a corporate or guest network), use `npx expo start --tunnel`.
> If styles or fonts look wrong after changing config, clear the cache with `npx expo start -c`.

---

## 🎮 How to Play

1. Tap **Start Game**. Blue goes first.
2. Hand the phone to that team's **clue-giver** and tap **Start Round**.
3. Describe the big word at the top of the card **without saying it or any of the 5 taboo words** below it.
   - **Swipe UP** ✅ when your team guesses correctly (+1 point)
   - **Swipe DOWN** ⏭️ to skip
4. When the 60-second timer ends, the buzzer sounds and the screen shows how many points the team scored.
5. Pass the phone to the next team (Blue → Red → Green → …).
6. Tap **End Game** whenever you're done to see the final scores and the winner.

**Between rounds**
- Tap **✏️ Edit** above the scores to fix any score with **− / +**, then tap **Done**.
- The start screen shows what the previous team scored last round.

**Deck behavior**
- Cards are shuffled and **never repeat until every card has been used**.
- Progress is saved on the device, so closing the app doesn't reset it.
- Once every word has been used, you'll get an **"All words used!"** notice and the deck reshuffles.

---

## ✍️ Customizing the Cards

All cards live in [`mobile/app/data/`](mobile/app/data/):

| File | Contents |
|---|---|
| [`coreCards.ts`](mobile/app/data/coreCards.ts) | General vocab, Chicago, brands, food, animals, places, movies, sports… |
| [`bollywoodMillennialCards.ts`](mobile/app/data/bollywoodMillennialCards.ts) | Bollywood, Indian pop culture, millennial music/TV/movies/nostalgia |
| [`cards.ts`](mobile/app/data/cards.ts) | Combines the lists above into the deck (don't add words here) |

### Card format

Each card is a single line: the **word**, a `|`, then the **taboo words** separated by commas.

```ts
'WORD|TABOO1,TABOO2,TABOO3,TABOO4,TABOO5',
```

Example:

```ts
'DEEP DISH PIZZA|CHICAGO,THICK,LOU MALNATI\'S,GIORDANO\'S,CRUST',
```

### Add a card
Add a new line anywhere inside one of the arrays (keep the trailing comma):

```ts
'THE BEAR|CHEF,RESTAURANT,CHICAGO,YES CHEF,CARMY',
```

**Tips**
- Use **UPPERCASE** to match the rest of the deck.
- Aim for **5 taboo words**: the most obvious clues someone would use.
- Escape apostrophes with a backslash: `'MCDONALD\'S|...'`
- Don't use `|` or `,` inside a word or taboo word.
- Duplicate words are **removed automatically**, so you don't need to check for them.

### Remove a card
Delete its line. Saved "used" progress for removed words is ignored automatically.

### Add a whole new category file

1. Create `mobile/app/data/myCards.ts`:
   ```ts
   export const MY_CARDS_RAW: string[] = [
       'WORD|TABOO1,TABOO2,TABOO3,TABOO4,TABOO5',
   ];
   ```
2. Add it in [`cards.ts`](mobile/app/data/cards.ts):
   ```ts
   import { MY_CARDS_RAW } from './myCards';
   // ...
   export const SAMPLE_CARDS: Card[] = [...CORE_CARDS_RAW, ...BOLLYWOOD_AND_MILLENNIAL_RAW, ...MY_CARDS_RAW]
   ```

New cards go straight into the unplayed pile on the next app reload, and players don't lose their progress.

### Other quick tweaks

| Setting | Where |
|---|---|
| Round length (seconds) | `TURN_DURATION_SECONDS` in [`mobile/app/types.ts`](mobile/app/types.ts) |
| Teams / rotation order | `TEAMS` in [`mobile/app/hooks/useGameState.ts`](mobile/app/hooks/useGameState.ts) (also update the `Team` type and `TEAM_STYLE` in `App.tsx`) |
| Buzzer sound | Replace [`mobile/assets/turn_ended.mp3`](mobile/assets/turn_ended.mp3) |
| Reset "used words" progress | Delete and reinstall the app, or change `USED_KEY` in `useGameState.ts` |

---

## 🛠️ Tech Stack

- [Expo SDK 58](https://expo.dev/) + React Native
- [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- React Native Reanimated + Gesture Handler for swiping
- `expo-audio` for the buzzer, AsyncStorage for deck progress
- [Outfit](https://fonts.google.com/specimen/Outfit) font via `@expo-google-fonts`

The repo root also contains an earlier **web version** (Vite + React) in `src/`. Run it with `npm install && npm run dev` from the root.
