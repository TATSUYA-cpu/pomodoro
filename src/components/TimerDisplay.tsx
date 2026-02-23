type Mode = 'work' | 'break';

interface TimerDisplayProps {
  timeLeft: number;
  totalTime: number;
  mode: Mode;
  isFinished: boolean;
}

const MODE_COLOR: Record<Mode, string> = {
  work: '#f43f5e',    // rose-500
  break: '#10b981',  // emerald-500
};

const MODE_GLOW: Record<Mode, string> = {
  work: 'rgba(244,63,94,0.15)',
  break: 'rgba(16,185,129,0.15)',
};

export default function TimerDisplay({ timeLeft, totalTime, mode, isFinished }: TimerDisplayProps) {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = totalTime > 0 ? timeLeft / totalTime : 0;

  const size = 300;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const color = MODE_COLOR[mode];
  const glow = MODE_GLOW[mode];

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer glow effect */}
      <div
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`,
          transition: 'background 0.5s ease',
        }}
      />

      {/* SVG Progress Ring */}
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#27272a"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s ease' }}
        />
      </svg>

      {/* Time Text */}
      <div className="absolute flex flex-col items-center gap-1">
        <span
          className="font-mono font-bold tabular-nums text-zinc-100 leading-none"
          style={{
            fontSize: '5rem',
            color: isFinished ? color : undefined,
            transition: 'color 0.4s ease',
          }}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color, transition: 'color 0.4s ease' }}
        >
          {isFinished ? '完了！' : mode === 'work' ? '作業中' : '休憩中'}
        </span>
      </div>
    </div>
  );
}
