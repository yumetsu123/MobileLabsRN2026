import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type GestureType =
  | 'tap'
  | 'double'
  | 'long'
  | 'pan'
  | 'flingLeft'
  | 'flingRight'
  | 'pinch';

export type Stats = Record<GestureType, number> & { combo: number };

type GameState = {
  score: number;
  stats: Stats;
  last: GestureType | null;
};

const initialStats: Stats = {
  tap: 0,
  double: 0,
  long: 0,
  pan: 0,
  flingLeft: 0,
  flingRight: 0,
  pinch: 0,
  combo: 0,
};

const initialState: GameState = { score: 0, stats: initialStats, last: null };

const STORAGE_KEY = 'clicker_state_v1';

type GameContextType = {
  score: number;
  stats: Stats;
  register: (type: GestureType, points: number) => void;
  reset: () => void;
};

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          setState({
            ...initialState,
            ...parsed,
            stats: { ...initialStats, ...parsed.stats },
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }
  }, [state, loaded]);

  const register = useCallback((type: GestureType, points: number) => {
    setState((prev) => {
      const stats = { ...prev.stats, [type]: prev.stats[type] + 1 };
      if (type === 'double' && prev.last === 'pan') {
        stats.combo = prev.stats.combo + 1;
      }
      return { score: prev.score + points, stats, last: type };
    });
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const value = useMemo(
    () => ({ score: state.score, stats: state.stats, register, reset }),
    [state, register, reset]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}