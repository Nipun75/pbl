import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Wind, Gauge, Activity, ShieldAlert, Cpu } from 'lucide-react';

export default function EngineCutaway({ cycle, maxCycles, engineeredFeatures, selectedFeature, onSelectFeature }) {
  const [hoveredPart, setHoveredPart] = useState(null);

  // Compute thermal degradation color based on thermal stress and cycle ratio
  const degradationRatio = Math.min(1, Math.max(0, cycle / (maxCycles || 200)));
  const thermalStress = engineeredFeatures?.hpc_thermal_stress || 12.0;
  
  // Heat glow color interpolation
  const heatColor = degradationRatio > 0.7 
    ? '#EF4444' 
    : degradationRatio > 0.35 
      ? '#F59E0B' 
      : '#06B6D4';

  const parts = [
    {
      id: 'fan',
      name: 'Fan & Inlet Diffuser',
      key: 'rotor_speed_discrepancy',
      sensors: 's_1 (T2), s_5 (P2), s_8 (Nf)',
      coords: { x: 95, y: 150 },
      description: 'Air inlet and low-pressure fan spool providing initial compression and bypass flow.'
    },
    {
      id: 'lpc',
      name: 'Low Pressure Compressor (LPC)',
      key: 'pressure_ratio_margin',
      sensors: 's_2 (T24), s_6 (P15)',
      coords: { x: 195, y: 150 },
      description: 'Intermediate pressure booster stages feeding core compressor duct.'
    },
    {
      id: 'hpc',
      name: 'High Pressure Compressor (HPC) - PRIMARY FAULT ZONE',
      key: 'hpc_thermal_stress',
      sensors: 's_3 (T30), s_7 (P30), s_11 (Ps30)',
      coords: { x: 300, y: 150 },
      description: 'Critical HPC stage where aerodynamic stall margin drops and thermal accumulation peaks in FD001.'
    },
    {
      id: 'combustor',
      name: 'Annular Combustor Chamber',
      key: 'fuel_efficiency_penalty',
      sensors: 's_12 (phi fuel ratio), s_16 (farB)',
      coords: { x: 410, y: 150 },
      description: 'High-temperature fuel injection and ignition maintaining turbine drive pressure.'
    },
    {
      id: 'hpt',
      name: 'High Pressure Turbine & Bleed Cooling',
      key: 'bleed_coolant_flow_index',
      sensors: 's_17 (htBleed), s_20 (W31)',
      coords: { x: 505, y: 150 },
      description: 'Extracts core work to drive HPC spool; monitored for seal leakage and cooling flow decay.'
    },
    {
      id: 'lpt',
      name: 'Low Pressure Turbine & Exhaust Nozzle',
      key: 'cumulative_wear_stress',
      sensors: 's_4 (T50), s_21 (W32), s_15 (BPR)',
      coords: { x: 610, y: 150 },
      description: 'Expands core gas to drive fan and generates primary core exit thrust.'
    }
  ];

  return (
    <div className="relative w-full rounded-xl bg-gradient-to-b from-[#0B1120] to-[#06090F] border border-white/10 p-5 overflow-hidden">
      {/* HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-100 uppercase font-['Outfit']">
              Digital Twin Anatomy Cutaway
            </h3>
            <p className="text-xs text-slate-400">
              Interactive 2-Spool Turbofan Cross-Section • Click Hotspots to inspect degradation
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: heatColor }} />
            <span className="text-slate-300">CORE THERMAL: </span>
            <span className="font-bold text-cyan-300">{thermalStress.toFixed(1)}° stress</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">DEGRADATION FACTOR: </span>
            <span className="font-bold" style={{ color: heatColor }}>{(degradationRatio * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* SVG Engine Cross-Section Graphic */}
      <div className="relative w-full aspect-[2.6/1] max-h-[290px] flex items-center justify-center">
        <svg 
          viewBox="0 0 740 300" 
          className="w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.6)]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Dynamic thermal glow gradient */}
            <linearGradient id="engineHeatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
              <stop offset="35%" stopColor={heatColor} stopOpacity={0.25 + degradationRatio * 0.45} />
              <stop offset="70%" stopColor={heatColor} stopOpacity={0.4 + degradationRatio * 0.5} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.3" />
            </linearGradient>

            <linearGradient id="casingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#0A0F1D" />
            </linearGradient>

            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Engine Nacelle & Outer Bypass Casing */}
          <path 
            d="M 50 70 Q 200 40 450 50 L 680 75 L 670 100 L 440 85 Q 200 75 70 95 Z" 
            fill="url(#casingGrad)" 
            stroke="#334155" 
            strokeWidth="1.5" 
          />
          <path 
            d="M 50 230 Q 200 260 450 250 L 680 225 L 670 200 L 440 215 Q 200 225 70 205 Z" 
            fill="url(#casingGrad)" 
            stroke="#334155" 
            strokeWidth="1.5" 
          />

          {/* Bypass Airflow Arrows / Waves */}
          <g stroke="rgba(6, 182, 212, 0.25)" strokeWidth="1" strokeDasharray="4 4" fill="none">
            <path d="M 120 85 Q 350 70 650 90" />
            <path d="M 120 215 Q 350 230 650 210" />
          </g>

          {/* Core Gas Path Casing with Dynamic Thermal Fill */}
          <path 
            d="M 170 110 L 330 115 L 430 120 L 490 125 L 640 135 L 640 165 L 490 175 L 430 180 L 330 185 L 170 190 Z" 
            fill="url(#engineHeatGrad)" 
            stroke={heatColor} 
            strokeWidth="1.8"
            filter="url(#neonGlow)"
          />

          {/* Central Rotating Spool Shaft */}
          <rect x="90" y="146" width="560" height="8" rx="4" fill="#64748B" stroke="#94A3B8" strokeWidth="1" />
          
          {/* Fan Stage Blades (Front) */}
          <g transform="translate(95, 150)">
            <ellipse rx="18" ry="60" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
            <line x1="-12" y1="-55" x2="12" y2="55" stroke="#38BDF8" strokeWidth="2" />
            <line x1="-12" y1="55" x2="12" y2="-55" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="0" cy="0" r="14" fill="#0284C7" />
          </g>

          {/* LPC Stage Blades */}
          <g transform="translate(195, 150)">
            <ellipse rx="10" ry="38" fill="none" stroke="#0EA5E9" strokeWidth="2" />
            <line x1="-6" y1="-35" x2="6" y2="35" stroke="#0EA5E9" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="9" fill="#0369A1" />
          </g>

          {/* HPC Compressor Stages (CRITICAL REGION - Highlighted) */}
          <g transform="translate(300, 150)">
            {/* Pulsing ring around HPC in warning/critical */}
            {degradationRatio > 0.4 && (
              <circle cx="0" cy="0" r="38" fill="none" stroke={heatColor} strokeWidth="1.5" strokeDasharray="3 3" className="pulse-radar" />
            )}
            <ellipse rx="14" ry="32" fill="none" stroke={heatColor} strokeWidth="2.5" />
            <line x1="-8" y1="-30" x2="8" y2="30" stroke={heatColor} strokeWidth="2" />
            <line x1="8" y1="-30" x2="-8" y2="30" stroke={heatColor} strokeWidth="2" />
            <circle cx="0" cy="0" r="11" fill={heatColor} fillOpacity="0.4" />
          </g>

          {/* Combustor Flame Section */}
          <g transform="translate(410, 150)">
            <rect x="-24" y="-22" width="48" height="44" rx="8" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" strokeWidth="1.5" />
            <Flame className="w-5 h-5 text-amber-400" x="-10" y="-10" />
            {/* Fuel injectors */}
            <circle cx="-16" cy="-15" r="3" fill="#FBBF24" />
            <circle cx="-16" cy="15" r="3" fill="#FBBF24" />
          </g>

          {/* HPT (High Pressure Turbine) */}
          <g transform="translate(505, 150)">
            <ellipse rx="9" ry="28" fill="none" stroke="#F43F5E" strokeWidth="2" />
            <line x1="-5" y1="-26" x2="5" y2="26" stroke="#F43F5E" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="8" fill="#BE123C" />
          </g>

          {/* LPT (Low Pressure Turbine) & Exit Nozzle */}
          <g transform="translate(610, 150)">
            <ellipse rx="12" ry="34" fill="none" stroke="#A855F7" strokeWidth="2" />
            <line x1="-7" y1="-32" x2="7" y2="32" stroke="#A855F7" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="10" fill="#7E22CE" />
            {/* Exhaust flow cone */}
            <polygon points="15,-18 55,-8 55,8 15,18" fill="rgba(168, 85, 247, 0.15)" stroke="#A855F7" strokeWidth="1" />
          </g>

          {/* Interactive Diagnostic Hotspot Nodes */}
          {parts.map((p) => {
            const isSelected = selectedFeature === p.key;
            const isHovered = hoveredPart === p.id;
            return (
              <g 
                key={p.id}
                className="cursor-pointer transition-all duration-300"
                onClick={() => onSelectFeature && onSelectFeature(p.key)}
                onMouseEnter={() => setHoveredPart(p.id)}
                onMouseLeave={() => setHoveredPart(null)}
              >
                {/* Outer highlight target ring */}
                <circle 
                  cx={p.coords.x} 
                  cy={p.coords.y} 
                  r={isSelected ? 22 : isHovered ? 18 : 14} 
                  fill={isSelected ? 'rgba(6, 182, 212, 0.25)' : 'rgba(255, 255, 255, 0.05)'}
                  stroke={isSelected ? '#06B6D4' : isHovered ? '#38BDF8' : 'rgba(255, 255, 255, 0.3)'}
                  strokeWidth={isSelected ? 2.5 : 1.2}
                />
                <circle 
                  cx={p.coords.x} 
                  cy={p.coords.y} 
                  r="4" 
                  fill={isSelected ? '#22D3EE' : '#94A3B8'} 
                />
                
                {/* Station Tag */}
                <text 
                  x={p.coords.x} 
                  y={p.coords.y - 28} 
                  textAnchor="middle" 
                  fill={isSelected ? '#22D3EE' : '#CBD5E1'} 
                  fontSize="9.5" 
                  fontWeight={isSelected ? '700' : '500'}
                  fontFamily="Inter, sans-serif"
                >
                  {p.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Component Sensor Telemetry Bar */}
      <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 md:grid-cols-6 gap-2">
        {parts.map((p) => {
          const isSelected = selectedFeature === p.key;
          const val = engineeredFeatures ? engineeredFeatures[p.key] : null;
          return (
            <motion.div
              key={p.id}
              whileHover={{ y: -2 }}
              onClick={() => onSelectFeature && onSelectFeature(p.key)}
              className={`p-2 rounded-lg cursor-pointer transition-all text-xs ${
                isSelected 
                  ? 'bg-cyan-500/15 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]' 
                  : 'bg-white/5 border border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 truncate">
                <span>{p.name.split(' ')[0]}</span>
                <span className="font-mono text-[9px] text-cyan-400">HOTSPOT</span>
              </div>
              <div className="font-mono font-semibold text-slate-100 text-sm mt-0.5 truncate">
                {val !== null && val !== undefined ? val.toFixed(2) : '--'}
              </div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">
                {p.sensors.split(',')[0]}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
