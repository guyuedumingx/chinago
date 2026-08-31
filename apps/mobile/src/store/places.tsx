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
import type { PlaceResult } from '@/types';

const STORAGE_KEY = 'chinago:saved-places:v1';

type PlacesContextValue = {
  saved: PlaceResult[];
  loaded: boolean;
  save: (place: PlaceResult) => Promise<void>;
  remove: (id: string) => Promise<void>;
  isSaved: (id: string) => boolean;
  get: (id: string) => PlaceResult | undefined;
};

const PlacesContext = createContext<PlacesContextValue | null>(null);

export function PlacesProvider({ children }: PropsWithChildren) {
  const [saved, setSaved] = useState<PlaceResult[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSaved(JSON.parse(raw) as PlaceResult[]);
      })
      .finally(() => setLoaded(true));
  }, []);

  const commit = useCallback(async (next: PlaceResult[]) => {
    setSaved(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const save = useCallback(
    async (place: PlaceResult) => {
      const next = [place, ...saved.filter((item) => item.id !== place.id)];
      await commit(next);
    },
    [commit, saved]
  );

  const remove = useCallback(
    async (id: string) => {
      await commit(saved.filter((item) => item.id !== id));
    },
    [commit, saved]
  );

  const value = useMemo<PlacesContextValue>(
    () => ({
      saved,
      loaded,
      save,
      remove,
      isSaved: (id) => saved.some((item) => item.id === id),
      get: (id) => saved.find((item) => item.id === id)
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
