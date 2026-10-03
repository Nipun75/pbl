import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plane, Search, X, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function FleetModal({ isOpen, onClose, fleetData, selectedUnit, onSelectUnit }) {
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const fleet = fleetData?.fleet || [];

  const filteredFleet = fleet.filter((unit) => {
    const matchesFilter = filter === 'ALL' || unit.health_state === filter;
    const matchesSearch = searchTerm === '' || unit.unit_nr.toString().includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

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
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-['Outfit'] flex items-center gap-2">
                NASA C-MAPSS Fleet Telemetry (100 Turbofan Units)
              </h2>
              <p className="text-xs text-slate-400">
                Live operational health and remaining life across all engines in the fleet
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

        {/* Filter Controls Row */}
        <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.01]">
          <div className="flex items-center gap-2">
            {[
              { id: 'ALL', label: `All (${fleet.length})` },
              { id: 'NORMAL', label: `Normal (${fleetData?.normal_count || 0})`, color: 'text-emerald-400' },
              { id: 'WARNING', label: `Warning (${fleetData?.warning_count || 0})`, color: 'text-amber-400' },
              { id: 'CRITICAL', label: `Critical (${fleetData?.critical_count || 0})`, color: 'text-rose-400' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === f.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                } ${f.color || ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Unit ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50"
            />
          </div>
        </div>

        {/* Units Grid */}
        <div className="p-5 flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredFleet.map((u) => {
              const isSelected = selectedUnit === u.unit_nr;
              return (
                <div
                  key={u.unit_nr}
                  onClick={() => {
                    onSelectUnit(u.unit_nr);
                    onClose();
                  }}
                  className={`p-3 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                      : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-white text-xs">
                      Unit #{u.unit_nr}
                    </span>
                    <span 
                      className="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono"
                      style={{ 
                        backgroundColor: `${u.status_color}20`, 
                        color: u.status_color 
                      }}
                    >
                      {u.health_state}
                    </span>
                  </div>

                  <div className="text-xs space-y-0.5">
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>RUL:</span>
                      <strong className="text-white font-mono">{Math.round(u.predicted_rul)} cyc</strong>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Health:</span>
                      <strong className="font-mono" style={{ color: u.status_color }}>
                        {u.health_index.toFixed(0)}%
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[10px]">
                      <span>Cycles:</span>
                      <span className="font-mono">{u.current_cycle}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-xs">
          <span className="text-slate-400 text-xs font-mono">
            Showing {filteredFleet.length} of {fleet.length} turbofan units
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
