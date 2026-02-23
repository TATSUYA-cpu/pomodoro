type Mode = 'work' | 'break';

interface TimerControlsProps {
  isRunning: boolean;
  mode: Mode;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

const MODE_STYLE: Record<Mode, { base: string; hover: string; shadow: string }> = {
  work: {
    base: 'bg-rose-500',
    hover: 'hover:bg-rose-400',
    shadow: 'shadow-rose-500/30',
  },
  break: {
    base: 'bg-emerald-500',
    hover: 'hover:bg-emerald-400',
    shadow: 'shadow-emerald-500/30',
  },
};

function PlayIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="6,3 20,12 6,21" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <rect x="5" y="4" width="4" height="16" rx="1.5" />
      <rect x="15" y="4" width="4" height="16" rx="1.5" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export default function TimerControls({ isRunning, mode, onStart, onPause, onReset }: TimerControlsProps) {
  const style = MODE_STYLE[mode];

  return (
    <div className="flex items-center gap-6">
      {/* Reset */}
      <button
        onClick={onReset}
        className="w-12 h-12 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-all duration-200 flex items-center justify-center"
        aria-label="リセット"
      >
        <ResetIcon />
      </button>

      {/* Play / Pause */}
      <button
        onClick={isRunning ? onPause : onStart}
        className={`w-20 h-20 rounded-full ${style.base} ${style.hover} text-white transition-all duration-200 flex items-center justify-center shadow-lg ${style.shadow} active:scale-95`}
        aria-label={isRunning ? '一時停止' : 'スタート'}
      >
        {isRunning ? <PauseIcon /> : <PlayIcon />}
      </button>

      {/* Spacer for visual balance */}
      <div className="w-12 h-12" aria-hidden="true" />
    </div>
  );
}
