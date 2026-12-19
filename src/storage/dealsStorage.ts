import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  isStoredDealsState,
  SavedDealsState,
} from "@/domain/gameDeals";

const STORAGE_KEY = "jeux-ag.deals.v1";
let pendingWrite: Promise<void> = Promise.resolve();

export async function loadDealsState(): Promise<SavedDealsState | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Les données locales sont illisibles. Effacez le stockage local pour repartir à zéro.");
  }
  if (!isStoredDealsState(value)) {
    throw new Error("Les données locales ne sont pas reconnues par cette version.");
  }
  return value;
}

export function saveDealsState(state: SavedDealsState): Promise<void> {
  const serialized = JSON.stringify(state);
  pendingWrite = pendingWrite
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(STORAGE_KEY, serialized));
  return pendingWrite;
}
