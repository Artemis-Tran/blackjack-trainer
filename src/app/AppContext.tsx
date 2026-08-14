import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import {
  clearAllProgress,
  clearChartProgress,
  recordAttempt,
} from '../domain/progress';
import type { Attempt } from '../domain/progress';
import { createProgressRepository } from '../domain/persistence';
import type { AppData, ProgressRepository } from '../domain/persistence';
import type { TableRules } from '../domain/types';
import { rulesKey } from '../domain/strategy';

interface TrainerContextValue {
  data: AppData;
  rulesId: string;
  practiceRevision: number;
  persistenceWarning: string | null;
  lastPracticePath: string;
  setLastPracticePath: (path: string) => void;
  addAttempt: (attempt: Attempt) => void;
  applyRules: (rules: TableRules) => void;
  setReducedMotion: (reduced: boolean) => void;
  clearChart: () => void;
  clearProgress: () => void;
}

const TrainerContext = createContext<TrainerContextValue | null>(null);

const unavailableRepository = (): ProgressRepository =>
  createProgressRepository({
    getItem() {
      throw new Error('Storage unavailable');
    },
    setItem() {
      throw new Error('Storage unavailable');
    },
  });

function browserRepository(): ProgressRepository {
  try {
    return createProgressRepository(window.localStorage);
  } catch {
    return unavailableRepository();
  }
}

export function TrainerProvider({ children }: { children: ReactNode }) {
  const [repository] = useState(browserRepository);
  const [initial] = useState(() => repository.load());
  const [data, setData] = useState<AppData>(initial.data);
  const [persistenceWarning, setPersistenceWarning] = useState<string | null>(
    initial.ok
      ? null
      : initial.reason === 'invalid'
        ? 'Saved progress could not be read and was reset.'
        : 'Progress cannot be saved in this browser. Practice will continue for this page visit.',
  );
  const [lastPracticePath, setLastPracticePath] =
    useState('/practice/scenario');
  const [practiceRevision, setPracticeRevision] = useState(0);
  const firstSave = useRef(true);

  useEffect(() => {
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    if (!repository.save(data).ok) {
      // Reporting an external storage failure is the result of this sync effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPersistenceWarning(
        'Progress cannot be saved in this browser. Practice will continue for this page visit.',
      );
    }
  }, [data, repository]);

  const addAttempt = useCallback((attempt: Attempt) => {
    setData((current) => ({
      ...current,
      progress: recordAttempt(current.progress, attempt),
    }));
  }, []);

  const applyRules = useCallback((rules: TableRules) => {
    setData((current) => ({
      ...current,
      settings: { ...current.settings, rules },
    }));
    setPracticeRevision((revision) => revision + 1);
  }, []);

  const setReducedMotion = useCallback((reducedMotion: boolean) => {
    setData((current) => ({
      ...current,
      settings: { ...current.settings, reducedMotion },
    }));
  }, []);

  const clearChart = useCallback(() => {
    setData((current) => ({
      ...current,
      progress: clearChartProgress(
        current.progress,
        rulesKey(current.settings.rules),
      ),
    }));
  }, []);

  const clearProgress = useCallback(() => {
    setData((current) => ({ ...current, progress: clearAllProgress() }));
    setPracticeRevision((revision) => revision + 1);
  }, []);

  const value = useMemo<TrainerContextValue>(
    () => ({
      data,
      rulesId: rulesKey(data.settings.rules),
      practiceRevision,
      persistenceWarning,
      lastPracticePath,
      setLastPracticePath,
      addAttempt,
      applyRules,
      setReducedMotion,
      clearChart,
      clearProgress,
    }),
    [
      addAttempt,
      applyRules,
      clearChart,
      clearProgress,
      data,
      lastPracticePath,
      persistenceWarning,
      practiceRevision,
      setReducedMotion,
    ],
  );

  return (
    <TrainerContext.Provider value={value}>{children}</TrainerContext.Provider>
  );
}

export function useTrainer(): TrainerContextValue {
  const context = useContext(TrainerContext);
  if (!context)
    throw new Error('useTrainer must be used within TrainerProvider');
  return context;
}
