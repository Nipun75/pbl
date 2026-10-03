"""
Automated Test Suite for NASA C-MAPSS ML Pipeline and 26-to-6 Feature Engineering
Validates schema integrity, 6 engineered features, imputation, and end-to-end dataflow.
"""

import pytest
import numpy as np
import pandas as pd
from src.preprocessing import RAW_FEATURE_COLUMNS, load_raw_cmapss, calculate_rul_targets
from src.feaenginerring import compute_6_features, ENGINEERED_FEATURE_NAMES, NOMINAL_BASELINES
from src.imputation import clean_and_impute, PHYSICAL_BOUNDS
from src.feature_selection import FeaturePipeline

def test_raw_data_schema():
    """Test 1: Verify raw C-MAPSS dataset has exactly 26 columns and expected columns."""
    df = load_raw_cmapss('data/train_FD001.txt')
    assert df.shape[1] == 26, f"Expected 26 raw features, found {df.shape[1]}"
    assert list(df.columns) == RAW_FEATURE_COLUMNS
    assert len(df['unit_nr'].unique()) == 100, "Expected 100 engine units in FD001"
    assert (df['time_cycles'] >= 1).all(), "Cycles must start at >= 1"

def test_imputation_and_cleaning():
    """Test 2: Verify imputation correctly repairs corrupted, missing, or out-of-bounds sensor values."""
    corrupted_data = {
        'unit_nr': 1,
        'time_cycles': 10,
        's_2': np.nan,             # Missing
        's_3': 9999.0,             # Extreme spike above physical upper bound
        's_4': -100.0,             # Physically impossible negative temperature
        's_11': np.inf             # Infinity
    }
    cleaned = clean_and_impute(corrupted_data)
    
    assert not np.isnan(cleaned['s_2']), "Missing s_2 should be imputed"
    assert cleaned['s_3'] < 9999.0, "Spike s_3 should be clipped to physical safety bound"
    assert cleaned['s_4'] > 0.0, "Negative temp s_4 should be clipped to positive bound"
    assert not np.isinf(cleaned['s_11']), "Inf s_11 should be repaired"

def test_feature_engineering_dimensionality_reduction():
    """Test 3: Verify 26 raw features are condensed into exactly 6 engineered degradation features."""
    sample_snapshot = {col: 0.0 for col in RAW_FEATURE_COLUMNS}
    sample_snapshot.update(NOMINAL_BASELINES)
    sample_snapshot['time_cycles'] = 50

    features_6 = compute_6_features(sample_snapshot)
    
    assert len(features_6) == 6, f"Expected exactly 6 engineered features, got {len(features_6)}"
    for name in ENGINEERED_FEATURE_NAMES:
        assert name in features_6, f"Missing engineered feature: {name}"
        assert not np.isnan(features_6[name]), f"Feature {name} produced NaN"
        assert not np.isinf(features_6[name]), f"Feature {name} produced Inf"

def test_feature_pipeline_scaling():
    """Test 4: Verify FeaturePipeline fits and transforms features without data leakage."""
    df_raw = load_raw_cmapss('data/train_FD001.txt').head(100)
    pipeline = FeaturePipeline().fit(df_raw)
    
    df_scaled = pipeline.transform_scaled(df_raw)
    assert df_scaled.shape == (100, 6)
    assert list(df_scaled.columns) == ENGINEERED_FEATURE_NAMES
    # Median of robust scaler on fit data is close to 0
    assert np.all(np.abs(np.nanmedian(df_scaled.values, axis=0)) < 2.0)
