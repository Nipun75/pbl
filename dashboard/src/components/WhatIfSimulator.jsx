import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sliders, RotateCcw, Zap, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';

const PRESETS = {
  factory_new: {
    label: 'Nominal New Engine',
    values: {
      hpc_thermal_stress: 12.0,
      pressure_ratio_margin: 0.852,
      rotor_speed_discrepancy: 0.0,
      fuel_efficiency_penalty: 4.39,
      bleed_coolant_flow_index: 24.3,
      cumulative_wear_stress: 0.1
    }
  },
  mid_life: {
    label: 'Mid-Life Cruise Wear',
    values: {
      hpc_thermal_stress: 16.5,
      pressure_ratio_margin: 0.81,
      rotor_speed_discrepancy: 1.8,
      fuel_efficiency_penalty: 4.65,
      bleed_coolant_flow_index: 26.5,
      cumulative_wear_stress: 3.5
    }
  },
  compressor_wash: {
    label: 'Post-Compressor Wash',
    values: {
      hpc_thermal_stress: 13.2,
      pressure_ratio_margin: 0.845,
      rotor_speed_discrepancy: 0.4,
      fuel_efficiency_penalty: 4.42,
      bleed_coolant_flow_index: 24.8,
      cumulative_wear_stress: 1.2
    }
  },
  critical_stall: {
    label: 'Near-Stall Critical Limit',
    values: {
      hpc_thermal_stress: 23.5,
      pressure_ratio_margin: 0.73,
      rotor_speed_discrepancy: 4.9,
      fuel_efficiency_penalty: 5.15,
      bleed_coolant_flow_index: 30.8,
      cumulative_wear_stress: 11.2
    }
  }
};

const SLIDER_CONFIGS = [
  {
    key: 'hpc_thermal_stress',
    name: 'HPC Thermal Stress',
    unit: 'deg',
    min: 10.0,
    max: 26.0,
    step: 0.1,
    desc: 'Core temperature buildup in HPC blading (T30 relative to LPC/LPT)'
  },
  {
    key: 'pressure_ratio_margin',
    name: 'Pressure Ratio Margin',
    unit: 'ratio',
    min: 0.70,
    max: 0.90,
    step: 0.005,
    desc: 'Static-to-total pressure ratio at HPC outlet (Ps30 / P30)'
  },
  {
    key: 'rotor_speed_discrepancy',
    name: 'Rotor Speed Discrepancy',
    unit: '%',
    min: -1.0,
    max: 6.0,
    step: 0.1,
    desc: 'Deviation between core shaft speed and fan shaft speed'
  },
  {
    key: 'fuel_efficiency_penalty',
    name: 'Fuel Efficiency Penalty',
    unit: 'factor',
    min: 4.20,
    max: 5.40,
    step: 0.01,
    desc: 'Fuel flow to pressure ratio relative to bypass ratio (phi * BPR)'
  },
  {
    key: 'bleed_coolant_flow_index',
    name: 'Bleed & Coolant Flow',
    unit: 'index',
    min: 22.0,
    max: 33.0,
    step: 0.1,
    desc: 'Enthalpy bleed loss and turbine cooling seal leakage'
  },
  {
    key: 'cumulative_wear_stress',
    name: 'Cumulative Wear Stress',
    unit: 'pts',
    min: 0.0,
    max: 15.0,
    step: 0.1,
    desc: 'Cycle progression composite drift across degradation sensors'
  }
];

export default function WhatIfSimulator({ currentFeatures, onSimulate, isSimulating }) {
  const [sliderVals, setSliderVals] = useState(
    currentFeatures || PRESETS.factory_new.values
  );

  useEffect(() => {
    if (currentFeatures) {
      setSliderVals(currentFeatures);
    }
  }, [currentFeatures]);

  const handleChange = (key, val) => {
    const updated = { ...sliderVals, [key]: parseFloat(val) };
    setSliderVals(updated);
    if (onSimulate) {
      onSimulate(updated);
    }
  };

  const handleApplyPreset = (presetKey) => {
    const vals = PRESETS[presetKey].values;
    setSliderVals(vals);
    if (onSimulate) {
      onSimulate(vals);
    }
  };

  const handleReset = () => {
    if (currentFeatures) {
      setSliderVals(currentFeatures);
      if (onSimulate) {
        onSimulate(currentFeatures);
      }
    }
  };

  return (
    <div className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-100 uppercase font-['Outfit'] flex items-center gap-2">
              What-If Digital Twin Scenario Studio
              {isSimulating && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono animate-pulse">
                  SIMULATION ACTIVE
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Interactively modulate 6 engineered degradation parameters to test maintenance interventions
            </p>
          </div>
        </div>

        {/* Reset button */}
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Telemetry</span>
        </button>
      </div>

      {/* Preset Scenario Quick-Select Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(PRESETS).map(([key, item]) => (
          <button
            key={key}
            onClick={() => handleApplyPreset(key)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 hover:bg-cyan-500/10 transition-all"
          >
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* 6 Interactive Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SLIDER_CONFIGS.map((cfg) => {
          const val = sliderVals[cfg.key] !== undefined ? sliderVals[cfg.key] : cfg.min;
          return (
            <div key={cfg.key} className="bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/15 transition-all">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-200">{cfg.name}</span>
                <span className="font-mono font-bold text-cyan-300">
                  {typeof val === 'number' ? val.toFixed(cfg.step < 0.01 ? 3 : 2) : val} {cfg.unit}
                </span>
              </div>
              <input
                type="range"
                min={cfg.min}
                max={cfg.max}
                step={cfg.step}
                value={val}
                onChange={(e) => handleChange(cfg.key, e.target.value)}
                className="w-full my-1.5"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">{cfg.desc}</span>
                <span className="font-mono text-slate-500 shrink-0">{cfg.min} - {cfg.max}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
