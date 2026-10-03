import React from 'react';
import { motion } from 'framer-motion';
import { Clock, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function RULGauge({ rul, maxRul = 130, healthState = 'NORMAL', statusColor = '#10B981', confidence = 98.4, trueRul }) {
  const percentage = Math.min(100, Math.max(0, (rul / maxRul) * 100));
  
  // Circumference for radius 80
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getStatusIcon = () => {
    if (healthState === 'NORMAL') return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
    if (healthState === 'WARNING') return <AlertTriangle className="w-4 h-4 text-amber-400" />;
    return <AlertOctagon className="w-4 h-4 text-rose-500 animate-pulse" />;
  };

  return (
    <div className="glass-panel p-5 relative overflow-hidden flex flex-col items-center justify-between">
      {/* Background radial highlight */}
      <div 
        className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: statusColor }}
      />

      {/* Header */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 font-['Outfit'] tracking-wider uppercase">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span>Remaining Useful Life (RUL)</span>
        </div>
        <div 
          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border"
          style={{ 
            backgroundColor: `${statusColor}15`, 
            borderColor: `${statusColor}40`,
            color: statusColor 
          }}
        >
          {getStatusIcon()}
          <span>{healthState}</span>
        </div>
      </div>

      {/* Circular Gauge Graphic */}
      <div className="relative w-48 h-48 flex items-center justify-center my-1">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 180 180">
          {/* Background track circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="11"
            fill="transparent"
          />
          {/* Animated Progress Arc */}
          <motion.circle
            cx="90"
            cy="90"
            r={radius}
            stroke={statusColor}
            strokeWidth="12"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            strokeLinecap="round"
            fill="transparent"
            style={{
              filter: `drop-shadow(0 0 10px ${statusColor}80)`
            }}
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span 
            key={rul}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl font-extrabold tracking-tight telemetry-num text-white"
          >
            {rul !== undefined && rul !== null ? Math.round(rul) : '--'}
          </motion.span>
          <span className="text-[11px] uppercase tracking-widest text-slate-400 font-medium">
            Cycles Left
          </span>
          {trueRul !== undefined && trueRul !== null && (
            <span className="text-[10px] text-cyan-400/90 font-mono mt-0.5">
              True: {trueRul} cyc
            </span>
          )}
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-white/10 text-xs">
        <div className="bg-white/5 rounded-lg p-2 text-center">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ML Confidence</span>
          <span className="font-mono font-bold text-cyan-300 text-sm">{confidence}%</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2 text-center">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Degradation Rate</span>
          <span className="font-mono font-bold text-slate-200 text-sm">
            {(100 / Math.max(1, rul || 1)).toFixed(2)}x
          </span>
        </div>
      </div>
    </div>
  );
}
