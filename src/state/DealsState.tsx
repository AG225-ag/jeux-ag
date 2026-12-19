import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_DEALS_STATE,
  removePriceAlert,
  SavedDealsState,
  setPriceAlert,
  toggleSavedGame,
} from "@/domain/gameDeals";
import { loadDealsState, saveDealsState } from "@/storage/dealsStorage";

type DealsContextValue = {
  state: SavedDealsState;
  hydrated: boolean;
  storageError: string | null;
  toggleSaved: (gameId: string) => void;
  savePriceTarget: (gameId: string, targetPrice: number) => void;
  clearPriceTarget: (gameId: string) => void;
  setPlatformFilter: (platform: string) => void;
  setGenreFilter: (genre: string) => void;
};

const DealsContext = createContext<DealsContextValue | null>(null);

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "Erreur inattendue de stockage.";
}

export function DealsStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(INITIAL_DEALS_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadDealsState()
      .then((saved) => {
        if (!active) return;
        if (saved) {
          const liveIds = saved.savedGameIds.filter((id) => /^\d{1,12}$/.test(id));
          const liveIdSet = new Set(liveIds);
          setState({
            ...saved,
            savedGameIds: liveIds,
            priceAlerts: saved.priceAlerts.filter((alert) =>
              liveIdSet.has(alert.gameId),
            ),
          });
        }
        setCanPersist(true);
      })
      .catch((error: unknown) => {
        if (active) setStorageError(messageFromError(error));
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !canPersist) return;
    saveDealsState(state)
      .then(() => setStorageError(null))
      .catch((error: unknown) => setStorageError(messageFromError(error)));
  }, [canPersist, hydrated, state]);

  const toggleSaved = useCallback((gameId: string) => {
    setState((current) => toggleSavedGame(current, gameId));
  }, []);

  const savePriceTarget = useCallback((gameId: string, targetPrice: number) => {
    setState((current) => setPriceAlert(current, gameId, targetPrice));
  }, []);

  const clearPriceTarget = useCallback((gameId: string) => {
    setState((current) => removePriceAlert(current, gameId));
  }, []);

  const setPlatformFilter = useCallback((platform: string) => {
    setState((current) => ({ ...current, platformFilter: platform }));
  }, []);

  const setGenreFilter = useCallback((genre: string) => {
    setState((current) => ({ ...current, genreFilter: genre }));
  }, []);

  const value = useMemo(
    () => ({
      state,
      hydrated,
      storageError,
      toggleSaved,
      savePriceTarget,
      clearPriceTarget,
      setPlatformFilter,
      setGenreFilter,
    }),
    [
      state,
      hydrated,
      storageError,
      toggleSaved,
      savePriceTarget,
      clearPriceTarget,
      setPlatformFilter,
      setGenreFilter,
    ],
  );

  return <DealsContext.Provider value={value}>{children}</DealsContext.Provider>;
}

export function useDealsState(): DealsContextValue {
  const value = useContext(DealsContext);
  if (!value) {
    throw new Error("useDealsState doit être utilisé dans DealsStateProvider.");
  }
  return value;
}
