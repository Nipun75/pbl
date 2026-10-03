import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, ChevronRight, Sparkles, Info, ArrowDownRight, ArrowUpRight, Cpu } from 'lucide-react';

export default function ExplainabilityPanel({ xaiData, selectedFeature, onSelectFeature }) {
  const [expandedFeature, setExpandedFeature] = useState(null);

  if (!xaiData) {
    return (
      <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[300px] text-slate-400">
        <Sparkles className="w-8 h-8 text-cyan-400 animate-spin mb-2" />
        <p className="text-sm">Calculating SHAP XAI Attributions...</p>
      </div>
    );
  }

  const { base_value, predicted_rul, sum_shap, feature_attributions, narrative } = xaiData;

  // Find max absolute SHAP value for scaling bar widths
  const maxShapAbs = Math.max(...(feature_attributions || []).map(f => Math.abs(f.shap_value)), 1.0);

  return (
    <div className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-100 uppercase font-['Outfit'] flex items-center gap-2">
              Explainable AI (XAI) Attribution
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-mono">
                SHAP TreeExplainer
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Feature contribution decomposition from 26 raw inputs condensed into 6 physical indicators
            </p>
          </div>
        </div>

        {/* Base Value & Prediction Formula Banner */}
        <div className="flex items-center gap-2 text-xs font-mono bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
          <span className="text-slate-400">Base RUL: <strong className="text-slate-200">{base_value}</strong></span>
          <span className="text-slate-500">+</span>
          <span className="text-slate-400">Σ SHAP: <strong className={sum_shap < 0 ? 'text-rose-400' : 'text-emerald-400'}>{sum_shap > 0 ? `+${sum_shap}` : sum_shap}</strong></span>
          <span className="text-slate-500">=</span>
          <span className="text-cyan-300 font-bold">RUL: {predicted_rul}</span>
        </div>
      </div>

      {/* Natural Language Diagnostic Summary Callout */}
      <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-cyan-950/30 to-violet-950/20 border border-cyan-500/20 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-200 leading-relaxed font-sans">
          <span className="font-semibold text-cyan-300">Diagnostic Finding: </span>
          {narrative}
        </p>
      </div>

      {/* 6 Feature Attribution Waterfall Bars */}
      <div className="space-y-2.5">
        {(feature_attributions || []).map((feat, idx) => {
          const isNegative = feat.shap_value < 0;
          const barWidthPercent = Math.min(100, Math.max(8, (Math.abs(feat.shap_value) / maxShapAbs) * 100));
          const isSelected = selectedFeature === feat.feature_key;
          const isExpanded = expandedFeature === feat.feature_key;

          return (
            <motion.div
              key={feat.feature_key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onSelectFeature && onSelectFeature(feat.feature_key)}
              className={`p-2.5 rounded-lg transition-all cursor-pointer border ${
                isSelected 
                  ? 'bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                  : 'bg-white/5 border-white/5 hover:border-white/20'
              }`}
            >
              {/* Feature Title Row */}
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] text-slate-400 font-semibold">#{idx + 1}</span>
                  <span className="font-medium text-slate-200">{feat.feature_name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    (val: {feat.feature_value})
                  </span>
                </div>
                
                {/* SHAP Impact Pill */}
                <div className="flex items-center gap-1 font-mono text-xs font-bold">
                  {isNegative ? (
                    <span className="flex items-center text-rose-400">
                      <ArrowDownRight className="w-3.5 h-3.5" />
                      {feat.shap_value} cyc
                    </span>
                  ) : (
                    <span className="flex items-center text-emerald-400">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      +{feat.shap_value} cyc
                    </span>
                  )}
                </div>
              </div>

              {/* Relative Impact Progress Bar */}
              <div className="w-full h-2 bg-slate-800/80 rounded-full overflow-hidden flex items-center">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidthPercent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    isNegative 
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' 
                      : 'bg-gradient-to-r from-teal-400 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                  }`}
                />
              </div>

              {/* Sub-description */}
              <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                <span className="truncate">{feat.description}</span>
                <span className="font-mono text-[9px] shrink-0 text-slate-500">
                  {isNegative ? 'DEDUCTS RUL' : 'EXTENDS RUL'}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
