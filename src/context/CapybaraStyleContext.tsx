import React, { createContext, useContext, useState } from 'react';
import { CapybaraStyle } from '../types';
import { loadSavedState, saveCapyStyle } from '../utils/storage';

interface CapybaraStyleContextValue {
  capyStyle: CapybaraStyle;
  setCapyStyle: (style: CapybaraStyle) => void;
  toggleCapyStyle: () => void;
}

const CapybaraStyleContext = createContext<CapybaraStyleContextValue>({
  capyStyle: '2d',
  setCapyStyle: () => {},
  toggleCapyStyle: () => {},
});

export const CapybaraStyleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [capyStyle, setStyleState] = useState<CapybaraStyle>(() => loadSavedState().capyStyle);

  const setCapyStyle = (style: CapybaraStyle) => {
    setStyleState(style);
    saveCapyStyle(style);
  };

  const toggleCapyStyle = () => {
    setStyleState((prev) => {
      const next: CapybaraStyle = prev === '2d' ? '3d' : '2d';
      saveCapyStyle(next);
      return next;
    });
  };

  return (
    <CapybaraStyleContext.Provider value={{ capyStyle, setCapyStyle, toggleCapyStyle }}>
      {children}
    </CapybaraStyleContext.Provider>
  );
};

export function useCapybaraStyle(): CapybaraStyleContextValue {
  return useContext(CapybaraStyleContext);
}
