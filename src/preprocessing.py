"""
NASA C-MAPSS Preprocessing Module
Handles loading, validation, and standard preprocessing for the 26 raw features of C-MAPSS.
"""

import os
import numpy as np
import pandas as pd
from typing import Tuple, Dict, Any, List

# Standard 26-column NASA C-MAPSS schema
RAW_FEATURE_COLUMNS = [
    'unit_nr',        # 1: Engine unit number
    'time_cycles',    # 2: Operational cycle number
    'setting_1',      # 3: Operational setting 1 (Altitude)
    'setting_2',      # 4: Operational setting 2 (Mach number)
    'setting_3',      # 5: Operational setting 3 (TRA - Throttle Resolver Angle)
    's_1',            # 6: Fan inlet temperature (T2)
    's_2',            # 7: LPC outlet temperature (T24)
    's_3',            # 8: HPC outlet temperature (T30)
    's_4',            # 9: LPT outlet temperature (T50)
    's_5',            # 10: Fan inlet pressure (P2)
    's_6',            # 11: Bypass-duct pressure (P15)
    's_7',            # 12: HPC outlet pressure (P30)
    's_8',            # 13: Physical fan speed (Nf)
    's_9',            # 14: Physical core speed (Nc)
    's_10',           # 15: Engine pressure ratio (epr)
    's_11',           # 16: Static pressure at HPC outlet (Ps30)
    's_12',           # 17: Ratio of fuel flow to Ps30 (phi)
    's_13',           # 18: Corrected fan speed (NRf)
    's_14',           # 19: Corrected core speed (NRc)
    's_15',           # 20: Bypass Ratio (BPR)
    's_16',           # 21: Burner fuel-air ratio (farB)
    's_17',           # 22: Bleed Enthalpy (htBleed)
    's_18',           # 23: Demanded fan speed (Nf_dmd)
    's_19',           # 24: Demanded corrected fan speed (PCNfR_dmd)
    's_20',           # 25: HPT coolant bleed (W31)
    's_21'            # 26: LPT coolant bleed (W32)
]

SENSOR_NAMES_MAP = {
    'setting_1': 'Altitude / Throttle 1',
    'setting_2': 'Mach Number 2',
    'setting_3': 'TRA Angle 3',
    's_1': 'T2 - Total temp at fan inlet',
    's_2': 'T24 - LPC outlet temp',
    's_3': 'T30 - HPC outlet temp',
    's_4': 'T50 - LPT outlet temp',
    's_5': 'P2 - Fan inlet pressure',
    's_6': 'P15 - Bypass-duct pressure',
    's_7': 'P30 - HPC outlet pressure',
    's_8': 'Nf - Physical fan speed',
    's_9': 'Nc - Physical core speed',
    's_10': 'epr - Engine pressure ratio',
    's_11': 'Ps30 - Static HPC pressure',
    's_12': 'phi - Fuel flow / Ps30 ratio',
    's_13': 'NRf - Corrected fan speed',
    's_14': 'NRc - Corrected core speed',
    's_15': 'BPR - Bypass Ratio',
    's_16': 'farB - Burner fuel-air ratio',
    's_17': 'htBleed - Bleed Enthalpy',
    's_18': 'Nf_dmd - Demanded fan speed',
    's_19': 'PCNfR_dmd - Demanded corrected fan speed',
    's_20': 'W31 - HPT coolant bleed',
    's_21': 'W32 - LPT coolant bleed'
}

def load_raw_cmapss(file_path: str) -> pd.DataFrame:
    """
    Loads raw C-MAPSS dataset from whitespace-delimited file.
    Validates presence of 26 features.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"C-MAPSS data file not found at: {file_path}")
    
    df = pd.read_csv(file_path, sep=r'\s+', header=None)
    if df.shape[1] >= 26:
        df = df.iloc[:, :26]
    else:
        raise ValueError(f"Expected at least 26 columns, found {df.shape[1]}")
    
    df.columns = RAW_FEATURE_COLUMNS
    df['unit_nr'] = df['unit_nr'].astype(int)
    df['time_cycles'] = df['time_cycles'].astype(int)
    return df

def calculate_rul_targets(df: pd.DataFrame, max_rul_cap: float = 125.0) -> pd.DataFrame:
    """
    Computes true Remaining Useful Life (RUL) and Health Index (HI) for each cycle.
    In NASA C-MAPSS benchmark:
    - RUL = max(time_cycles for unit) - current(time_cycles)
    - max_rul_cap prevents early plateau bias (standard piecewise linear RUL).
    - Health Index (HI) = continuous 0% to 100% health score.
    """
    df = df.copy()
    max_cycles_per_unit = df.groupby('unit_nr')['time_cycles'].max().reset_index()
    max_cycles_per_unit.rename(columns={'time_cycles': 'max_cycles'}, inplace=True)
    
    df = df.merge(max_cycles_per_unit, on='unit_nr', how='left')
    
    # Ground truth raw remaining cycles
    df['true_rul_raw'] = df['max_cycles'] - df['time_cycles']
    
    # Standard benchmark piecewise linear RUL
    df['rul_piecewise'] = df['true_rul_raw'].clip(upper=max_rul_cap)
    
    # Health Index (HI): 100% at cycle 1, dropping to 0% at failure cycle
    cycle_ratio = df['time_cycles'] / df['max_cycles']
    raw_hi = 100.0 * (1.0 - np.power(np.clip(cycle_ratio, 0.0, 1.0), 2.2))
    df['health_index'] = np.clip(raw_hi, 0.0, 100.0)
    
    # Health Category: Healthy (HI >= 70%), Warning (25% <= HI < 70%), Critical (HI < 25%)
    conditions = [
        df['health_index'] >= 70.0,
        (df['health_index'] >= 25.0) & (df['health_index'] < 70.0),
        df['health_index'] < 25.0
    ]
    choices = ['NORMAL', 'WARNING', 'CRITICAL']
    df['health_state'] = np.select(conditions, choices, default='NORMAL')
    
    return df

def load_cmapss_test(test_file: str, rul_file: str, max_rul_cap: float = 125.0) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """
    Loads test dataset and corresponding ground truth RUL for final cycles.
    """
    test_df = load_raw_cmapss(test_file)
    rul_truth = pd.read_csv(rul_file, sep=r'\s+', header=None).iloc[:, 0].values
    
    last_cycles = test_df.groupby('unit_nr')['time_cycles'].max().reset_index()
    last_cycles['true_end_rul'] = rul_truth[:len(last_cycles)]
    last_cycles['true_end_rul_capped'] = last_cycles['true_end_rul'].clip(upper=max_rul_cap)
    
    return test_df, last_cycles
