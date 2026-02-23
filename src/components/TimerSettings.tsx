'use client';

import { useState } from 'react';

export interface Settings {
  workMinutes: number;
  breakMinutes: number;
}

interface TimerSettingsProps {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onClose: () => void;
}

function StepInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-300 text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-9 h-9 rounded-full bg-zinc-700 hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-200 flex items-center justify-center text-xl leading-none transition-all"
          aria-label="減らす"
        >
          −
        </button>
        <span className="w-20 text-center font-mono text-zinc-100 text-xl font-semibold tabular-nums">
          {value}
          <span className="text-xs text-zinc-400 font-normal ml-1">分</span>
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-9 h-9 rounded-full bg-zinc-700 hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-200 flex items-center justify-center text-xl leading-none transition-all"
          aria-label="増やす"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function TimerSettings({ settings, onSave, onClose }: TimerSettingsProps) {
  const [workMinutes, setWorkMinutes] = useState(settings.workMinutes);
  const [breakMinutes, setBreakMinutes] = useState(settings.breakMinutes);

  const hasChanged =
    workMinutes !== settings.workMinutes || breakMinutes !== settings.breakMinutes;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-zinc-800 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl border border-zinc-700">
        <h2 className="text-zinc-100 font-semibold text-lg mb-1">タイマー設定</h2>
        <p className="text-zinc-500 text-xs mb-6">設定を変更すると現在のタイマーがリセットされます</p>

        <div className="flex flex-col gap-5">
          <StepInput
            label="作業時間"
            value={workMinutes}
            min={1}
            max={99}
            onChange={setWorkMinutes}
          />
          <div className="border-t border-zinc-700" />
          <StepInput
            label="休憩時間"
            value={breakMinutes}
            min={1}
            max={60}
            onChange={setBreakMinutes}
          />
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-sm font-medium transition-all"
          >
            キャンセル
          </button>
          <button
            onClick={() => onSave({ workMinutes, breakMinutes })}
            disabled={!hasChanged}
            className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
