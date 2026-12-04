/**
 * App-weiter Zustand: Einstellungen, Trainingsverlauf, geladenes Spielerprofil
 * und Live-Meta, dauerhaft gespeichert in AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { MetaDeck } from '../data/metaDecks';
import { fetchCardIcons, type PlayerProfile } from '../lib/api';
import type { DailyResult } from '../lib/daily';
import { DEFAULT_DAILY_GOAL } from '../lib/progress';
import { DEFAULT_TRAINER, TrainerConfig } from '../lib/trainerConfig';

export interface Settings {
  trainer: TrainerConfig;
  /** Basis-URL des eigenen API-Proxys (Cloudflare Worker), leer = offline. */
  proxyUrl: string;
  playerTag: string;
  haptics: boolean;
  /** Runden pro Tag für die Serie. */
  dailyGoal: number;
}

export const DEFAULT_SETTINGS: Settings = {
  trainer: DEFAULT_TRAINER,
  proxyUrl: '',
  playerTag: '',
  haptics: true,
  dailyGoal: DEFAULT_DAILY_GOAL,
};

export interface SessionResult {
  at: number;
  preset: TrainerConfig['preset'];
  score: number;
  maxScore: number;
  exact: number;
  questions: number;
  avgError: number;
  avgReactionMs: number;
}

export interface LiveMeta {
  decks: MetaDeck[];
  generatedAt: string;
  sampleBattles: number;
  fetchedAt: number;
}

interface Store {
  loaded: boolean;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  updateTrainer: (patch: Partial<TrainerConfig>) => void;
  history: SessionResult[];
  addResult: (r: SessionResult) => void;
  clearHistory: () => void;
  /** Ergebnisse der täglichen Herausforderung, Schlüssel = lokales Datum YYYY-MM-DD. */
  daily: Record<string, DailyResult>;
  saveDaily: (key: string, r: DailyResult) => void;
  player: PlayerProfile | null;
  setPlayer: (p: PlayerProfile | null) => void;
  liveMeta: LiveMeta | null;
  setLiveMeta: (m: LiveMeta | null) => void;
  /** Offizielle Kartenbilder (nur URLs), leer = Kacheln ohne Bild. */
  cardIcons: Record<string, string>;
}

const KEY = 'cr.state.v1';
const MAX_HISTORY = 1000;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<SessionResult[]>([]);
  const [daily, setDaily] = useState<Record<string, DailyResult>>({});
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [liveMeta, setLiveMeta] = useState<LiveMeta | null>(null);
  const [cardIcons, setCardIcons] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const s = JSON.parse(raw);
          setSettings({
            ...DEFAULT_SETTINGS,
            ...s.settings,
            trainer: { ...DEFAULT_TRAINER, ...s.settings?.trainer },
          });
          setHistory(Array.isArray(s.history) ? s.history : []);
          setDaily(s.daily && typeof s.daily === 'object' ? s.daily : {});
          setPlayer(s.player ?? null);
          setLiveMeta(s.liveMeta ?? null);
          setCardIcons(s.cardIcons ?? {});
        }
      } catch (e) {
        console.warn('Gespeicherter Zustand konnte nicht geladen werden', e);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ settings, history, daily, player, liveMeta, cardIcons })).catch(() => {});
  }, [loaded, settings, history, daily, player, liveMeta, cardIcons]);

  // Icons einmal über den Proxy holen, sobald er konfiguriert ist.
  const proxyUrl = settings.proxyUrl;
  const hasIcons = Object.keys(cardIcons).length > 0;
  useEffect(() => {
    if (!loaded || !proxyUrl || hasIcons) return;
    fetchCardIcons(proxyUrl).then(setCardIcons).catch(() => {});
  }, [loaded, proxyUrl, hasIcons]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateTrainer = useCallback((patch: Partial<TrainerConfig>) => {
    setSettings((prev) => ({ ...prev, trainer: { ...prev.trainer, ...patch } }));
  }, []);

  const addResult = useCallback((r: SessionResult) => {
    setHistory((prev) => [r, ...prev].slice(0, MAX_HISTORY));
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  // Eine Runde pro Tag: ein vorhandenes Ergebnis wird nicht überschrieben.
  const saveDaily = useCallback((key: string, r: DailyResult) => {
    setDaily((prev) => (key in prev ? prev : { ...prev, [key]: r }));
  }, []);

  const value = useMemo(
    () => ({
      loaded,
      settings,
      updateSettings,
      updateTrainer,
      history,
      addResult,
      clearHistory,
      daily,
      saveDaily,
      player,
      setPlayer,
      liveMeta,
      setLiveMeta,
      cardIcons,
    }),
    [loaded, settings, updateSettings, updateTrainer, history, addResult, clearHistory, daily, saveDaily, player, liveMeta, cardIcons],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore muss innerhalb von StoreProvider verwendet werden');
  return store;
}
