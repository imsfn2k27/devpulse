import { RefreshCw, Trash2, ExternalLink } from 'lucide-react';

export default function MonitorCard({
  monitor,
  isSelected,
  onSelect,
  onPing,
  onDelete,
  pingingId,
}) {
  const isUp = monitor.currentStatus === 'UP';
  const latestPing = monitor.history[monitor.history.length - 1];

  // Calculate uptime percentage from stored history
  const upCount = monitor.history.filter((h) => h.status === 'UP').length;
  const uptimePercent = monitor.history.length
    ? Math.round((upCount / monitor.history.length) * 100)
    : 0;

  return (
    <div
      onClick={() => onSelect(monitor)}
      className={`p-4 rounded-xl border transition cursor-pointer ${
        isSelected
          ? 'bg-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-500/5'
          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isUp ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
              }`}
            />
            <h4 className="font-semibold text-white truncate">{monitor.name}</h4>
          </div>
          <a
            href={monitor.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 mt-1 truncate"
          >
            {monitor.url}
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>

        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
            isUp
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
          }`}
        >
          {monitor.currentStatus}
        </span>
      </div>

      {/* Mini Uptime Bar */}
      <div className="flex gap-1 mt-4">
        {monitor.history.map((check, idx) => (
          <div
            key={idx}
            title={`${check.status} (${check.responseTime}ms)`}
            className={`h-2 flex-1 rounded-sm ${
              check.status === 'UP' ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Latency:{' '}
            <strong className="text-slate-200">
              {latestPing ? `${latestPing.responseTime}ms` : '--'}
            </strong>
          </span>
          <span>
            Uptime: <strong className="text-slate-200">{uptimePercent}%</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPing(monitor._id);
            }}
            disabled={pingingId === monitor._id}
            title="Ping Now"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                pingingId === monitor._id ? 'animate-spin text-emerald-400' : ''
              }`}
            />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(monitor._id);
            }}
            title="Delete Monitor"
            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}