"""
Health Index (HI) Estimation Module
Computes composite health metrics [0% - 100%] and severity states based on the 6 engineered degradation features.
"""

import numpy as np
import pandas as pd
from typing import Dict, Union, Tuple

# Health thresholds
HI_NORMAL_MIN = 70.0
HI_WARNING_MIN = 25.0

def compute_health_index_from_6_features(features_dict_or_df: Union[pd.DataFrame, Dict[str, float]]) -> Union[np.ndarray, float]:
    """
    Computes Health Index (0-100%) directly from the 6 engineered features.
    Uses multi-dimensional Euclidean degradation distance from healthy baseline.
    """
    is_dict = isinstance(features_dict_or_df, dict)
    if is_dict:
        df = pd.DataFrame([features_dict_or_df])
    else:
        df = features_dict_or_df.copy()

    # Nominal healthy baseline values for the 6 features
    nom_hpc = 12.0
    nom_pr = 0.85
    nom_rotor = 0.0
    nom_fuel = 4.39
    nom_bleed = 24.3
    nom_wear = 0.1

    # Feature weights based on prognostic sensitivity
    w_thermal = 0.25
    w_pr = 0.20
    w_rotor = 0.15
    w_fuel = 0.15
    w_bleed = 0.10
    w_wear = 0.15

    dev_thermal = np.maximum(0, (df['hpc_thermal_stress'] - nom_hpc) / 3.0)
    dev_pr = np.maximum(0, (nom_pr - df['pressure_ratio_margin']) / 0.05)
    dev_rotor = np.maximum(0, np.abs(df['rotor_speed_discrepancy'] - nom_rotor) / 2.0)
    dev_fuel = np.maximum(0, (df['fuel_efficiency_penalty'] - nom_fuel) / 0.15)
    dev_bleed = np.maximum(0, (df['bleed_coolant_flow_index'] - nom_bleed) / 1.0)
    dev_wear = np.maximum(0, (df['cumulative_wear_stress'] - nom_wear) / 2.0)

    composite_penalty = (
        w_thermal * dev_thermal +
        w_pr * dev_pr +
        w_rotor * dev_rotor +
        w_fuel * dev_fuel +
        w_bleed * dev_bleed +
        w_wear * dev_wear
    )

    # Convert composite penalty to health percentage: 100 * exp(-penalty / 2.5)
    hi = 100.0 * np.exp(-composite_penalty / 2.2)
    hi = np.clip(hi, 0.0, 100.0)

    if is_dict:
        return float(hi.iloc[0])
    return hi.values

def get_health_status(hi_value: float) -> Tuple[str, str, str]:
    """
    Returns (status_label, hex_color, advisory_text) based on Health Index.
    """
    if hi_value >= HI_NORMAL_MIN:
        return (
            "NORMAL",
            "#10B981", # Emerald
            "Turbofan parameters nominal. HPC compressor stages and spool dynamics within standard operating envelope."
        )
    elif hi_value >= HI_WARNING_MIN:
        return (
            "WARNING",
            "#F59E0B", # Amber
            "Moderate thermal and aerodynamic degradation detected. Scheduled borescope inspection recommended within 30 flight cycles."
        )
    else:
        return (
            "CRITICAL",
            "#EF4444", # Crimson
            "Accelerated wear and imminent compressor stall risk detected. Immediate maintenance overhaul required before next sortie."
        )
