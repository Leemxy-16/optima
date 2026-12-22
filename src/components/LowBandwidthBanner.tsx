import React from 'react';
import { WifiOff, Zap, ShieldCheck, RefreshCw } from 'lucide-react';

interface LowBandwidthBannerProps {
  dataSaverMode: boolean;
  onDisable: () => void;
  onRefreshCache?: () => void;
}

export const LowBandwidthBanner: React.FC<LowBandwidthBannerProps> = ({
  dataSaverMode,
  onDisable,
  onRefreshCache,
}) => {
  if (!dataSaverMode) return null;

  return (
    <aside
      id="low-bandwidth-active-banner"
      className="bg-emerald-950/90 text-emerald-100 border-b border-emerald-800 px-4 py-2 text-xs"
      aria-label="Low Bandwidth Mode Active Status"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <div className="w-5 h-5 rounded-full bg-emerald-700/80 flex items-center justify-center shrink-0">
            <WifiOff className="w-3 h-3 text-white" />
          </div>
          <div>
            <span className="font-bold text-emerald-300">Data Saver / Low-Bandwidth Mode Active:</span>{' '}
            <span className="text-emerald-200">
              Suppressing heavy media, rendering text-first WCAG-compliant study content, and caching resources for offline access.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="refresh-offline-cache-btn"
            onClick={onRefreshCache ?? (() => window.location.reload())}
            className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-900 hover:bg-emerald-800 text-emerald-200 border border-emerald-700 text-[11px] font-medium transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Fast Refresh</span>
          </button>
          <button
            id="disable-data-saver-btn"
            onClick={onDisable}
            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition-colors"
          >
            Switch to Full Media
          </button>
        </div>
      </div>
    </aside>
  );
};
