type Mode = 'work' | 'break';

export interface SessionRecord {
  id: string;
  mode: Mode;
  durationMinutes: number;
  completedAt: string; // ISO string
}

interface SessionHistoryProps {
  history: SessionRecord[];
  onClear: () => void;
  onClose: () => void;
}

const MODE_CONFIG: Record<Mode, { label: string; color: string; textColor: string }> = {
  work: { label: '作業', color: '#f43f5e', textColor: 'text-rose-400' },
  break: { label: '休憩', color: '#10b981', textColor: 'text-emerald-400' },
};

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatTotalMinutes(minutes: number): string {
  if (minutes === 0) return '0m';
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function groupByDate(records: SessionRecord[]): [string, SessionRecord[]][] {
  const map = new Map<string, SessionRecord[]>();
  for (const r of records) {
    const key = new Date(r.completedAt).toLocaleDateString('ja-JP');
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(r);
  }
  return [...map.entries()];
}

export default function SessionHistory({ history, onClear, onClose }: SessionHistoryProps) {
  const workSessions = history.filter((r) => r.mode === 'work');
  const breakSessions = history.filter((r) => r.mode === 'break');
  const totalWorkMin = workSessions.reduce((s, r) => s + r.durationMinutes, 0);
  const totalBreakMin = breakSessions.reduce((s, r) => s + r.durationMinutes, 0);
  const grouped = groupByDate(history);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-zinc-800 rounded-2xl w-full max-w-sm mx-4 shadow-2xl border border-zinc-700 flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-700 flex-shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-zinc-100 font-semibold text-lg">セッション履歴</h2>
            {history.length > 0 && (
              <span className="text-xs bg-zinc-600 text-zinc-300 rounded-full px-2 py-0.5 font-mono">
                {history.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 transition-colors"
            aria-label="閉じる"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {history.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-zinc-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-3 opacity-40">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            <p className="text-sm">まだセッションがありません</p>
            <p className="text-xs mt-1 opacity-60">タイマーを完走すると記録されます</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 p-4 border-b border-zinc-700 flex-shrink-0">
              <div className="bg-zinc-700/40 rounded-xl p-3">
                <p className="text-xs text-zinc-500 mb-1">作業セッション</p>
                <p className="text-zinc-100 font-semibold text-base">{workSessions.length}回</p>
                <p className={`text-xs mt-0.5 ${MODE_CONFIG.work.textColor}`}>
                  合計 {formatTotalMinutes(totalWorkMin)}
                </p>
              </div>
              <div className="bg-zinc-700/40 rounded-xl p-3">
                <p className="text-xs text-zinc-500 mb-1">休憩セッション</p>
                <p className="text-zinc-100 font-semibold text-base">{breakSessions.length}回</p>
                <p className={`text-xs mt-0.5 ${MODE_CONFIG.break.textColor}`}>
                  合計 {formatTotalMinutes(totalBreakMin)}
                </p>
              </div>
            </div>

            {/* Session list */}
            <div className="overflow-y-auto flex-1 px-4 py-3 flex flex-col gap-5">
              {grouped.map(([, records]) => (
                <div key={records[0].completedAt}>
                  <p className="text-xs text-zinc-500 font-medium mb-2 sticky top-0 bg-zinc-800 py-1">
                    {formatDate(records[0].completedAt)}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {records.map((r) => {
                      const cfg = MODE_CONFIG[r.mode];
                      return (
                        <div
                          key={r.id}
                          className="flex items-center gap-3 py-2 px-3 rounded-lg bg-zinc-700/30 hover:bg-zinc-700/50 transition-colors"
                        >
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: cfg.color }}
                          />
                          <span className="text-zinc-300 text-sm flex-1">{cfg.label}</span>
                          <span className="text-zinc-400 text-sm font-mono tabular-nums">
                            {r.durationMinutes}分
                          </span>
                          <span className="text-zinc-500 text-xs tabular-nums">
                            {formatTime(r.completedAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Clear button */}
            <div className="p-4 border-t border-zinc-700 flex-shrink-0">
              <button
                onClick={onClear}
                className="w-full py-2.5 rounded-xl bg-zinc-700/50 hover:bg-red-500/20 text-zinc-500 hover:text-red-400 text-sm font-medium transition-all"
              >
                履歴をすべてクリア
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
