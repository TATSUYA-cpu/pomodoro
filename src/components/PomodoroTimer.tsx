'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ModeSelector from './ModeSelector';
import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';
import TimerSettings, { type Settings } from './TimerSettings';
import SessionHistory, { type SessionRecord } from './SessionHistory';

type Mode = 'work' | 'break';

const DEFAULT_SETTINGS: Settings = {
  workMinutes: 25,
  breakMinutes: 5,
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function SettingsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export default function PomodoroTimer() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<SessionRecord[]>([]);
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_SETTINGS.workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Refs to capture latest values inside effects without stale closures
  const modeRef = useRef(mode);
  const settingsRef = useRef(settings);
  modeRef.current = mode;
  settingsRef.current = settings;

  // Load from localStorage after mount to avoid hydration mismatch
  useEffect(() => {
    const savedSettings = loadFromStorage<Settings>('pomodoro-settings', DEFAULT_SETTINGS);
    const savedHistory = loadFromStorage<SessionRecord[]>('pomodoro-history', []);
    setSettings(savedSettings);
    setHistory(savedHistory);
    setTimeLeft(savedSettings.workMinutes * 60);
  }, []);

  const totalTime = mode === 'work' ? settings.workMinutes * 60 : settings.breakMinutes * 60;

  // ① Countdown: シンプルに isRunning だけを監視
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]); // timeLeft や settings は依存しない

  // ② 完了検知: timeLeft が 0 になった瞬間だけ記録
  useEffect(() => {
    if (timeLeft !== 0 || !isRunning) return;

    setIsRunning(false);

    const m = modeRef.current;
    const s = settingsRef.current;
    const record: SessionRecord = {
      id: crypto.randomUUID(),
      mode: m,
      durationMinutes: m === 'work' ? s.workMinutes : s.breakMinutes,
      completedAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const updated = [record, ...prev];
      localStorage.setItem('pomodoro-history', JSON.stringify(updated));
      return updated;
    });
  }, [timeLeft, isRunning]);

  const getDuration = useCallback(
    (m: Mode, s: Settings) => (m === 'work' ? s.workMinutes : s.breakMinutes) * 60,
    [],
  );

  const handleModeChange = useCallback(
    (newMode: Mode) => {
      setMode(newMode);
      setTimeLeft(getDuration(newMode, settingsRef.current));
      setIsRunning(false);
    },
    [getDuration],
  );

  const handleReset = useCallback(() => {
    setTimeLeft(getDuration(modeRef.current, settingsRef.current));
    setIsRunning(false);
  }, [getDuration]);

  const handleSaveSettings = useCallback(
    (newSettings: Settings) => {
      setSettings(newSettings);
      localStorage.setItem('pomodoro-settings', JSON.stringify(newSettings));
      // 保存時点の mode を ref から読む（stale closure を回避）
      setTimeLeft(getDuration(modeRef.current, newSettings));
      setIsRunning(false);
      setShowSettings(false);
    },
    [getDuration],
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('pomodoro-history');
  }, []);

  return (
    <div className="flex flex-col items-center gap-10">
      <ModeSelector mode={mode} onModeChange={handleModeChange} disabled={isRunning} />

      <TimerDisplay
        timeLeft={timeLeft}
        totalTime={totalTime}
        mode={mode}
        isFinished={timeLeft === 0}
      />

      <TimerControls
        isRunning={isRunning}
        mode={mode}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={handleReset}
      />

      {/* Settings & History */}
      <div className="flex gap-3">
        <button
          onClick={() => { setShowSettings(true); setShowHistory(false); }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200 text-sm font-medium transition-all"
        >
          <SettingsIcon />
          設定
        </button>
        <button
          onClick={() => { setShowHistory(true); setShowSettings(false); }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200 text-sm font-medium transition-all"
        >
          <HistoryIcon />
          履歴
          {history.length > 0 && (
            <span className="text-xs bg-zinc-600 text-zinc-300 rounded-full px-1.5 min-w-[20px] text-center tabular-nums">
              {history.length}
            </span>
          )}
        </button>
      </div>

      {showSettings && (
        <TimerSettings
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showHistory && (
        <SessionHistory
          history={history}
          onClear={handleClearHistory}
          onClose={() => setShowHistory(false)}
        />
      )}
    </div>
  );
}
