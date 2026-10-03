import React from 'react';
import { motion } from 'framer-motion';
import { Database, X, ArrowRight, Gauge, Check } from 'lucide-react';

export default function RawSensorsDrawer({ isOpen, onClose, rawSensors, engineeredFeatures }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-5xl max-h-[90vh] glass-panel bg-[#0B1120] border border-cyan-500/30 rounded-2xl flex flex-col overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.25)]"
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-['Outfit'] flex items-center gap-2">
                NASA C-MAPSS 26 Raw Features &rarr; 6 Engineered Features Matrix
              </h2>
              <p className="text-xs text-slate-400">
                Full 26-sensor telemetry snapshot mapped to 6 high-level thermodynamic degradation indices
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6 Engineered Features Summary Top Banner */}
        <div className="p-4 bg-cyan-950/20 border-b border-cyan-500/20 grid grid-cols-2 md:grid-cols-6 gap-2">
          {Object.entries(engineeredFeatures || {}).map(([key, val]) => (
            <div key={key} className="bg-white/5 p-2 rounded-lg border border-white/10 text-xs">
              <span className="text-[10px] text-cyan-400 font-mono block truncate">
                {key.replace(/_/g, ' ').toUpperCase()}
              </span>
              <span className="font-mono font-bold text-white text-sm">
                {typeof val === 'number' ? val.toFixed(3) : val}
              </span>
            </div>
          ))}
        </div>

        {/* 26 Raw Sensors Table */}
        <div className="p-5 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(rawSensors || {}).map(([code, data]) => {
              const val = data.value;
              const name = data.name;
              return (
                <div 
                  key={code}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/15 flex items-center justify-between text-xs"
                >
                  <div className="truncate mr-2">
                    <span className="font-mono font-bold text-cyan-400 block text-xs">
                      {code}
                    </span>
                    <span className="text-[11px] text-slate-300 truncate block">
                      {name}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-bold text-white text-sm">
                      {typeof val === 'number' ? val.toLocaleString() : val}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-xs">
          <span className="text-slate-400 text-xs font-mono">
            26 Raw Parameters Synthesized via Domain Thermodynamics
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all font-medium"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
