"""
Imputation and Data Cleaning Module
Handles missing values, sensor dropouts, noise filtering, and physical range validation.
"""

import numpy as np
import pandas as pd
from typing import Union, Dict
from src.preprocessing import RAW_FEATURE_COLUMNS

# Physical operating ranges for the 26 NASA C-MAPSS parameters
PHYSICAL_BOUNDS = {
    'setting_1': (-0.01, 0.01),
    'setting_2': (-0.001, 0.001),
    'setting_3': (90.0, 110.0),
    's_1': (500.0, 530.0),
    's_2': (630.0, 660.0),
    's_3': (1550.0, 1630.0),
    's_4': (1370.0, 1450.0),
    's_5': (13.5, 15.5),
    's_6': (20.5, 22.5),
    's_7': (545.0, 565.0),
    's_8': (2380.0, 2400.0),
    's_9': (9000.0, 9250.0),
    's_10': (1.2, 1.4),
    's_11': (46.0, 49.0),
    's_12': (515.0, 530.0),
    's_13': (2380.0, 2400.0),
    's_14': (8050.0, 8300.0),
    's_15': (8.3, 8.7),
    's_16': (0.02, 0.04),
    's_17': (385.0, 405.0),
    's_18': (2380.0, 2400.0),
    's_19': (95.0, 105.0),
    's_20': (37.0, 41.0),
    's_21': (22.0, 25.0)
}

def clean_and_impute(df_or_dict: Union[pd.DataFrame, Dict[str, float]]) -> Union[pd.DataFrame, Dict[str, float]]:
    """
    Cleans raw sensor inputs:
    - Fills missing/NaN values with baseline physical medians
    - Replaces inf/-inf with boundary values
    - Clips physically impossible sensor spikes
    """
    is_dict = isinstance(df_or_dict, dict)
    if is_dict:
        df = pd.DataFrame([df_or_dict])
    else:
        df = df_or_dict.copy()

    for col in RAW_FEATURE_COLUMNS:
        if col in ['unit_nr', 'time_cycles']:
            if col in df.columns:
                df[col] = df[col].fillna(1).astype(int)
            continue

        if col in df.columns:
            # Replace infs
            df[col] = df[col].replace([np.inf, -np.inf], np.nan)
            
            # Median imputation if missing
            median_val = (PHYSICAL_BOUNDS[col][0] + PHYSICAL_BOUNDS[col][1]) / 2.0
            df[col] = df[col].fillna(median_val)
            
            # Bound clipping
            min_val, max_val = PHYSICAL_BOUNDS[col]
            margin = (max_val - min_val) * 0.5
            df[col] = df[col].clip(lower=min_val - margin, upper=max_val + margin)

    if is_dict:
        return df.iloc[0].to_dict()
    return df
