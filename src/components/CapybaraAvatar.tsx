import React, { useEffect, useState } from 'react';
import { CapybaraOutfit, CapybaraStyle } from '../types';
import { useCapybaraStyle } from '../context/CapybaraStyleContext';
import { Capybara2D, CapyMood } from './Capybara2D';
import { Capybara3D } from './Capybara3D';

export type { CapyMood };

interface CapybaraAvatarProps {
  mood?: CapyMood;
  outfit?: CapybaraOutfit;
  className?: string;
  onClick?: () => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  autoIdle?: boolean;
  showOrangeOnHead?: boolean;
  hideDefaultOrange?: boolean;
  wearingSleepMask?: boolean;
  styleOverride?: CapybaraStyle;
}

export const CapybaraAvatar: React.FC<CapybaraAvatarProps> = ({
  mood = 'idle',
  outfit,
  className = 'w-56 h-56',
  onClick,
  svgRef,
  autoIdle = false,
  showOrangeOnHead = false,
  hideDefaultOrange = false,
  wearingSleepMask = false,
  styleOverride,
}) => {
  const { capyStyle } = useCapybaraStyle();
  const activeStyle = styleOverride ?? capyStyle;

  const [isBlinking, setIsBlinking] = useState(false);
  const [isAutoYawning, setIsAutoYawning] = useState(false);
  const [chewPhase, setChewPhase] = useState(false);

  useEffect(() => {
    if (!autoIdle && mood !== 'idle') return;
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3400);
    return () => clearInterval(blinkInterval);
  }, [autoIdle, mood]);

  useEffect(() => {
    if (!autoIdle) return;
    const yawnInterval = setInterval(() => {
      setIsAutoYawning(true);
      setTimeout(() => setIsAutoYawning(false), 1650);
    }, 8500);
    return () => clearInterval(yawnInterval);
  }, [autoIdle]);

  useEffect(() => {
    if (mood !== 'eating') {
      setChewPhase(false);
      return;
    }
    const chewTimer = setInterval(() => {
      setChewPhase((p) => !p);
    }, 180);
    return () => clearInterval(chewTimer);
  }, [mood]);

  const effectiveMood: CapyMood = isAutoYawning && mood === 'idle' ? 'yawning' : mood;
  const closedEyes =
    isBlinking ||
    effectiveMood === 'happy' ||
    effectiveMood === 'laughing' ||
    effectiveMood === 'bathing' ||
    effectiveMood === 'sleepy' ||
    effectiveMood === 'yawning';

  if (activeStyle === '3d') {
    return (
      <Capybara3D
        effectiveMood={effectiveMood}
        closedEyes={closedEyes}
        chewPhase={chewPhase}
        outfit={outfit}
        showOrangeOnHead={showOrangeOnHead}
        wearingSleepMask={wearingSleepMask}
        className={className}
        onClick={onClick}
        svgRef={svgRef}
      />
    );
  }

  return (
    <Capybara2D
      effectiveMood={effectiveMood}
      closedEyes={closedEyes}
      chewPhase={chewPhase}
      outfit={outfit}
      showOrangeOnHead={showOrangeOnHead}
      hideDefaultOrange={hideDefaultOrange}
      wearingSleepMask={wearingSleepMask}
      className={className}
      onClick={onClick}
      svgRef={svgRef}
    />
  );
};
