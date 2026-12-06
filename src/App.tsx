import { useState } from 'react';
import { CapybaraOutfit, GameId, GameMode, HighScores } from './types';
import {
  loadSavedState,
  saveChildName,
  saveHighScore,
  saveMode,
} from './utils/storage';
import { HomeIsland } from './components/HomeIsland';
import { FeedingGame } from './games/FeedingGame';
import { DressUpGame } from './games/DressUpGame';
import { MemoryGame } from './games/MemoryGame';
import { MusicGame } from './games/MusicGame';
import { BedtimeStoryGame } from './games/BedtimeStoryGame';
import { OnsenStackGame } from './games/OnsenStackGame';
import { EyeCareGuardian } from './components/EyeCareGuardian';
import { CapybaraStyleProvider } from './context/CapybaraStyleContext';

const EMPTY_OUTFIT: CapybaraOutfit = {
  headwear: null,
  eyewear: null,
  neck: null,
  body: null,
};

export default function App() {
  const [initial] = useState(() => loadSavedState());
  const [activeGame, setActiveGame] = useState<GameId>('home');
  const [mode, setMode] = useState<GameMode>(initial.mode);
  const [childName, setChildName] = useState<string>(initial.childName);
  const [highScores, setHighScores] = useState<HighScores>(initial.highScores);
  const [outfit, setOutfit] = useState<CapybaraOutfit>(EMPTY_OUTFIT);

  const handleToggleMode = () => {
    setMode((prev) => {
      const next: GameMode = prev === 'easy' ? 'challenge' : 'easy';
      saveMode(next);
      return next;
    });
  };

  const handleSaveChildName = (name: string) => {
    setChildName(name);
    saveChildName(name);
  };

  const handleChangeOutfit = (next: CapybaraOutfit) => {
    setOutfit(next);
  };

  const handleScoreUpdate = (game: keyof HighScores, score: number) => {
    const updated = saveHighScore(game, score);
    setHighScores(updated);
  };

  const renderScreen = () => {
    switch (activeGame) {
      case 'feeding':
        return (
          <FeedingGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            bestScore={highScores.feeding}
            onScoreUpdate={(s) => handleScoreUpdate('feeding', s)}
            outfit={outfit}
          />
        );
      case 'dressup':
        return (
          <DressUpGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            outfit={outfit}
            onChangeOutfit={handleChangeOutfit}
            bestScore={highScores.dressup}
            onScoreUpdate={(s) => handleScoreUpdate('dressup', s)}
          />
        );
      case 'memory':
        return (
          <MemoryGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            bestScore={highScores.memory}
            onScoreUpdate={(s) => handleScoreUpdate('memory', s)}
          />
        );
      case 'music':
        return (
          <MusicGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            bestScore={highScores.music}
            onScoreUpdate={(s) => handleScoreUpdate('music', s)}
          />
        );
      case 'story':
        return (
          <BedtimeStoryGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            childName={childName}
            onSaveChildName={handleSaveChildName}
          />
        );
      case 'onsen':
        return (
          <OnsenStackGame
            mode={mode}
            onHome={() => setActiveGame('home')}
            bestScore={highScores.onsen}
            onScoreUpdate={(s) => handleScoreUpdate('onsen', s)}
          />
        );
      case 'home':
      default:
        return (
          <HomeIsland
            mode={mode}
            onToggleMode={handleToggleMode}
            onSelectGame={setActiveGame}
            outfit={outfit}
          />
        );
    }
  };

  return (
    <CapybaraStyleProvider>
      {renderScreen()}
      <EyeCareGuardian mode={mode} outfit={outfit} />
    </CapybaraStyleProvider>
  );
}
