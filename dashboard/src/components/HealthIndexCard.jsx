import React from 'react';
import { motion } from 'framer-motion';
import { Activity, TrendingDown, CheckCircle2, AlertTriangle, ShieldX } from 'lucide-react';

export default function HealthIndexCard({ healthIndex = 100, timeline = [], recommendation = '', statusColor = '#10B981', healthState = 'NORMAL' }) {
  // Generate mini SVG path for degradation curve
  const points = timeline.slice(-30);
  const minVal = 0;
  const maxVal = 100;
  const width = 160;
  const height = 44;

  const pathData = points.length > 1
    ? points.map((p, i) => {
        const x = (i / (points.length - 1)) * width;
        const y = height - ((p.health_index - minVal) / (maxVal - minVal)) * height;
        return `${i === 0 ? 'M' : 'L'} ${x} ${Math.max(2, Math.min(height - 2, y))}`;
      }).join(' ')
    : `M 0 ${height / 2} L ${width} ${height / 2}`;

  return (
    <div className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
      {/* Background glow */}
      <div 
        className="absolute -top-10 -left-10 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: statusColor }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 font-['Outfit'] tracking-wider uppercase">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Health Index (HI)</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Target: &gt;70%
        </span>
      </div>

      {/* Main Metric Value & Trend Graph */}
      <div className="flex items-end justify-between my-2">
        <div>
          <div className="flex items-baseline gap-1">
            <motion.span 
              key={healthIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-extrabold telemetry-num tracking-tight"
              style={{ color: statusColor }}
            >
              {healthIndex !== undefined && healthIndex !== null ? healthIndex.toFixed(1) : '--'}
            </motion.span>
            <span className="text-xl font-bold text-slate-400 font-mono">%</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
            <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
            <span>Degradation: {(100 - healthIndex).toFixed(1)}%</span>
          </div>
        </div>

        {/* Mini Historical Sparkline */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono mb-1">
            Last 30 Flights
          </span>
          <div className="w-40 h-11 bg-white/5 rounded-md p-1 border border-white/5 overflow-hidden">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
              <path
                d={pathData}
                fill="none"
                stroke={statusColor}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Maintenance Advisory Notice */}
      <div className="mt-2 pt-3 border-t border-white/10 text-xs">
        <div className="flex items-start gap-2 bg-white/5 p-2 rounded-lg">
          {healthState === 'NORMAL' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
          {healthState === 'WARNING' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
          {healthState === 'CRITICAL' && <ShieldX className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
          <p className="text-[11px] text-slate-300 leading-tight">
            {recommendation || "System running smoothly within verified flight certification envelope."}
          </p>
        </div>
      </div>
    </div>
  );
}
