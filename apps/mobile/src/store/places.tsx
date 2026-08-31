import AsyncStorage from 'expo-sqlite/kv-store';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import type { ResolvedPlaceResult } from '@/types';

const STORAGE_KEY = 'chinago:saved-places:v2';

type PlacesContextValue = {
  saved: ResolvedPlaceResult[];
  loaded: boolean;
  save: (place: ResolvedPlaceResult) => Promise<void>;
  remove: (id: string) => Promise<void>;
  isSaved: (id: string) => boolean;
  get: (id: string) => ResolvedPlaceResult | undefined;
};

const PlacesContext = createContext<PlacesContextValue | null>(null);

export function PlacesProvider({ children }: PropsWithChildren) {
  const [saved, setSaved] = useState<ResolvedPlaceResult[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSaved(JSON.parse(raw) as ResolvedPlaceResult[]);
      })
      .finally(() => setLoaded(true));
  }, []);

  const commit = useCallback(async (next: ResolvedPlaceResult[]) => {
    setSaved(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const save = useCallback(
    async (result: ResolvedPlaceResult) => {
      const next = [result, ...saved.filter((item) => item.place.id !== result.place.id)];
      await commit(next);
    },
    [commit, saved]
  );

  const remove = useCallback(
    async (id: string) => {
      await commit(saved.filter((item) => item.place.id !== id));
    },
    [commit, saved]
  );

  const value = useMemo<PlacesContextValue>(
    () => ({
      saved,
      loaded,
      save,
      remove,
      isSaved: (id) => saved.some((item) => item.place.id === id),
      get: (id) => saved.find((item) => item.place.id === id)
    }),
    [loaded, remove, save, saved]
  );

  return <PlacesContext.Provider value={value}>{children}</PlacesContext.Provider>;
}

export function usePlaces() {
  const context = useContext(PlacesContext);
  if (!context) throw new Error('usePlaces must be used inside PlacesProvider');
  return context;
}
