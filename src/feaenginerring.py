"""
Feature Engineering Module
Condenses 26 raw NASA C-MAPSS features into 6 domain-meaningful, physically grounded degradation features.
"""

import numpy as np
import pandas as pd
from typing import Union, Dict, List

ENGINEERED_FEATURE_NAMES = [
    'hpc_thermal_stress',          # 1: High Pressure Compressor Thermal Accumulation
    'pressure_ratio_margin',      # 2: Aerodynamic Pressure Ratio & Stall Margin (Ps30/P30)
    'rotor_speed_discrepancy',    # 3: Spool Friction & Speed Disparity (NRc/NRf)
    'fuel_efficiency_penalty',    # 4: Specific Fuel Ratio & Combustion Decay (phi * BPR)
    'bleed_coolant_flow_index',   # 5: Cooling Enthalpy & Turbine Bleed Leakage
    'cumulative_wear_stress'      # 6: Cumulative Cycle & Multi-Sensor Deviation Score
]

FEATURE_DESCRIPTIONS = {
    'hpc_thermal_stress': 'Thermal accumulation across HPC blades (T30 relative to T24/T50)',
    'pressure_ratio_margin': 'Ratio of static to total pressure at HPC outlet (Ps30/P30)',
    'rotor_speed_discrepancy': 'Deviation between corrected core speed and fan speed (NRc/NRf)',
    'fuel_efficiency_penalty': 'Thermodynamic fuel-to-pressure ratio adjusted by bypass ratio (phi * BPR)',
    'bleed_coolant_flow_index': 'Bleed enthalpy loss and turbine cooling flow leakage (htBleed * (W31+W32))',
    'cumulative_wear_stress': 'Time-weighted operational stress integrating cycle count and multi-sensor drift'
}

# Baseline healthy nominal sensor constants (estimated from healthy initial cycles 1-10)
NOMINAL_BASELINES = {
    's_2': 642.0,    # LPC outlet temp
    's_3': 1585.0,   # HPC outlet temp
    's_4': 1400.0,   # LPT outlet temp
    's_7': 553.5,    # HPC total pressure
    's_8': 2388.0,   # Fan speed
    's_9': 9050.0,   # Core speed
    's_11': 47.2,    # Static HPC pressure
    's_12': 521.8,   # Fuel flow ratio
    's_13': 2388.0,  # Corrected fan speed
    's_14': 8130.0,  # Corrected core speed
    's_15': 8.42,    # Bypass ratio
    's_17': 392.0,   # Bleed enthalpy
    's_20': 38.8,    # HPT coolant bleed
    's_21': 23.3     # LPT coolant bleed
}

def compute_6_features(df_or_dict: Union[pd.DataFrame, Dict[str, float]]) -> Union[pd.DataFrame, Dict[str, float]]:
    """
    Transforms 26 raw features into 6 high-level degradation features.
    Accepts either a pandas DataFrame or a single dictionary of sensor values.
    """
    is_dict = isinstance(df_or_dict, dict)
    if is_dict:
        df = pd.DataFrame([df_or_dict])
    else:
        df = df_or_dict.copy()

    # Safe extraction with defaults
    time_cycles = df['time_cycles'] if 'time_cycles' in df.columns else 1
    s2 = df['s_2'] if 's_2' in df.columns else NOMINAL_BASELINES['s_2']
    s3 = df['s_3'] if 's_3' in df.columns else NOMINAL_BASELINES['s_3']
    s4 = df['s_4'] if 's_4' in df.columns else NOMINAL_BASELINES['s_4']
    s7 = df['s_7'] if 's_7' in df.columns else NOMINAL_BASELINES['s_7']
    s8 = df['s_8'] if 's_8' in df.columns else NOMINAL_BASELINES['s_8']
    s9 = df['s_9'] if 's_9' in df.columns else NOMINAL_BASELINES['s_9']
    s11 = df['s_11'] if 's_11' in df.columns else NOMINAL_BASELINES['s_11']
    s12 = df['s_12'] if 's_12' in df.columns else NOMINAL_BASELINES['s_12']
    s13 = df['s_13'] if 's_13' in df.columns else NOMINAL_BASELINES['s_13']
    s14 = df['s_14'] if 's_14' in df.columns else NOMINAL_BASELINES['s_14']
    s15 = df['s_15'] if 's_15' in df.columns else NOMINAL_BASELINES['s_15']
    s17 = df['s_17'] if 's_17' in df.columns else NOMINAL_BASELINES['s_17']
    s20 = df['s_20'] if 's_20' in df.columns else NOMINAL_BASELINES['s_20']
    s21 = df['s_21'] if 's_21' in df.columns else NOMINAL_BASELINES['s_21']

    # 1. HPC Thermal Stress Index:
    # Measures the core temperature escalation relative to inlet/exhaust
    t_ratio = (s3 / (np.sqrt(np.maximum(s2 * s4, 1.0))))
    hpc_thermal_stress = (t_ratio - 1.62) * 100.0

    # 2. Aerodynamic Pressure Ratio & Stall Margin:
    # Static pressure to total pressure ratio at HPC outlet
    pressure_ratio_margin = (s11 / np.maximum(s7, 1e-4)) * 10.0

    # 3. Spool Friction & Speed Disparity:
    # Deviation of corrected core speed relative to fan speed
    speed_ratio = (s14 / np.maximum(s13, 1e-4))
    rotor_speed_discrepancy = (speed_ratio - 3.40) * 100.0

    # 4. Specific Fuel Ratio & Combustion Decay:
    # Fuel flow factor multiplied by bypass ratio
    fuel_efficiency_penalty = (s12 * s15) / 1000.0

    # 5. Bleed Enthalpy & Turbine Cooling Leakage:
    # Bleed enthalpy loss combined with coolant bleed rates
    bleed_coolant_flow_index = (s17 * (s20 + s21)) / 1000.0

    # 6. Cumulative Operational Wear & Multi-Sensor Deviation:
    # Log-cycle weighted composite drift of primary degradation indicators
    delta_s3 = np.maximum(0, (s3 - NOMINAL_BASELINES['s_3']) / 50.0)
    delta_s4 = np.maximum(0, (s4 - NOMINAL_BASELINES['s_4']) / 40.0)
    delta_s11 = np.maximum(0, (s11 - NOMINAL_BASELINES['s_11']) / 1.5)
    delta_s15 = np.maximum(0, (s15 - NOMINAL_BASELINES['s_15']) / 0.5)
    
    cycle_factor = np.log1p(np.maximum(1, time_cycles)) / 2.0
    cumulative_wear_stress = cycle_factor * (delta_s3 + delta_s4 + delta_s11 + delta_s15 + 0.1)

    result_df = pd.DataFrame({
        'hpc_thermal_stress': hpc_thermal_stress,
        'pressure_ratio_margin': pressure_ratio_margin,
        'rotor_speed_discrepancy': rotor_speed_discrepancy,
        'fuel_efficiency_penalty': fuel_efficiency_penalty,
        'bleed_coolant_flow_index': bleed_coolant_flow_index,
        'cumulative_wear_stress': cumulative_wear_stress
    }, index=df.index)

    if is_dict:
        return result_df.iloc[0].to_dict()
    return result_df
