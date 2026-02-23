'use client';

import { useState, useEffect, useCallback } from 'react';
import ModeSelector from './ModeSelector';
import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';

type Mode = 'work' | 'break';

const DURATIONS: Record<Mode, number> = {
  work: 25 * 60,
  break: 5 * 60,
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState<number>(DURATIONS.work);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const isFinished = timeLeft === 0;

  // Countdown interval
  useEffect(() => {
    if (!isRunning || isFinished) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isFinished]);

  // Auto-stop when finished
  useEffect(() => {
    if (isFinished) {
      setIsRunning(false);
    }
  }, [isFinished]);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    setTimeLeft(DURATIONS[newMode]);
    setIsRunning(false);
  }, []);

  const handleReset = useCallback(() => {
    setTimeLeft(DURATIONS[mode]);
    setIsRunning(false);
  }, [mode]);

  return (
    <div className="flex flex-col items-center gap-10">
      <ModeSelector
        mode={mode}
        onModeChange={handleModeChange}
        disabled={isRunning}
      />
      <TimerDisplay
        timeLeft={timeLeft}
        totalTime={DURATIONS[mode]}
        mode={mode}
        isFinished={isFinished}
      />
      <TimerControls
        isRunning={isRunning}
        mode={mode}
        onStart={() => setIsRunning(true)}
        onPause={() => setIsRunning(false)}
        onReset={handleReset}
      />
    </div>
  );
}
