type Mode = 'work' | 'break';

interface ModeSelectorProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  disabled: boolean;
}

export default function ModeSelector({ mode, onModeChange, disabled }: ModeSelectorProps) {
  return (
    <div className="flex gap-1 rounded-full bg-zinc-800 p-1">
      <button
        onClick={() => onModeChange('work')}
        disabled={disabled}
        className={`px-7 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-200 ${
          mode === 'work'
            ? 'bg-rose-500 text-white shadow-md'
            : 'text-zinc-500 hover:text-zinc-300 disabled:cursor-not-allowed'
        }`}
      >
        作業
      </button>
      <button
        onClick={() => onModeChange('break')}
        disabled={disabled}
        className={`px-7 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-200 ${
          mode === 'break'
            ? 'bg-emerald-500 text-white shadow-md'
            : 'text-zinc-500 hover:text-zinc-300 disabled:cursor-not-allowed'
        }`}
      >
        休憩
      </button>
    </div>
  );
}
