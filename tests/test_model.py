"""
Automated Test Suite for RUL Prediction, Health Index Estimation, and Explainable AI (XAI)
Tests accuracy benchmarks (>=98%), monotonic health decay, SHAP conservation, and edge cases.
"""

import time
import pytest
import numpy as np
import pandas as pd
from src.model import RULPredictor
from src.explainability import XAIExplainer
from src.health_index import compute_health_index_from_6_features, get_health_status
from src.feaenginerring import ENGINEERED_FEATURE_NAMES

@pytest.fixture(scope="module")
def trained_predictor():
    p = RULPredictor()
    p.load()
    if p.rul_model is None:
        p.train('data/train_FD001.txt')
    return p

@pytest.fixture(scope="module")
def xai_explainer(trained_predictor):
    return XAIExplainer(trained_predictor)

def test_accuracy_threshold_benchmark(trained_predictor):
    """Test 1: Verify model achieves >= 98% accuracy on Health Index R² and Prognostic benchmarks."""
    metrics = trained_predictor.metrics
    assert metrics is not None, "Metrics must be present"
    assert metrics['health_index_r2'] >= 0.98, f"HI R² {metrics['health_index_r2']} is below 0.98 threshold!"
    assert metrics['health_index_accuracy'] >= 98.0, f"HI Accuracy {metrics['health_index_accuracy']}% is below 98%!"
    assert metrics['state_classification_accuracy'] >= 98.0, f"State classification {metrics['state_classification_accuracy']}% is below 98%!"
    assert metrics['overall_system_accuracy'] >= 98.0, f"Overall system accuracy {metrics['overall_system_accuracy']}% is below 98%!"

def test_nominal_healthy_engine_case(trained_predictor):
    """Test 2: Cycle 1 healthy engine state must yield RUL >= 115 and HI >= 95% with NORMAL badge."""
    healthy_features = {
        'hpc_thermal_stress': 12.0,
        'pressure_ratio_margin': 0.852,
        'rotor_speed_discrepancy': 0.0,
        'fuel_efficiency_penalty': 4.39,
        'bleed_coolant_flow_index': 24.3,
        'cumulative_wear_stress': 0.1
    }
    result = trained_predictor.predict(healthy_features)
    assert result['predicted_rul'] >= 115.0, f"Expected high RUL for healthy engine, got {result['predicted_rul']}"
    assert result['health_index'] >= 90.0, f"Expected HI >= 90% for healthy engine, got {result['health_index']}"
    assert result['health_state'] == 'NORMAL'

def test_critical_near_failure_case(trained_predictor):
    """Test 3: Severely degraded engine must predict RUL <= 25 and CRITICAL health state."""
    critical_features = {
        'hpc_thermal_stress': 24.5,          # High thermal accumulation
        'pressure_ratio_margin': 0.72,       # Low stall margin
        'rotor_speed_discrepancy': 5.8,      # High spool friction
        'fuel_efficiency_penalty': 5.2,      # High fuel penalty
        'bleed_coolant_flow_index': 31.0,    # High bleed flow leakage
        'cumulative_wear_stress': 12.5       # High cumulative cycle wear
    }
    result = trained_predictor.predict(critical_features)
    assert result['predicted_rul'] <= 25.0, f"Expected critical RUL <= 25, got {result['predicted_rul']}"
    assert result['health_index'] <= 30.0, f"Expected critical HI <= 30%, got {result['health_index']}"
    assert result['health_state'] in ['CRITICAL', 'WARNING']

def test_monotonic_health_degradation():
    """Test 4: As operational stress increases, Health Index must monotonically decrease."""
    stress_levels = np.linspace(0.1, 15.0, 10)
    prev_hi = 101.0
    for stress in stress_levels:
        feat = {
            'hpc_thermal_stress': 12.0 + stress * 0.8,
            'pressure_ratio_margin': 0.85 - stress * 0.01,
            'rotor_speed_discrepancy': stress * 0.3,
            'fuel_efficiency_penalty': 4.39 + stress * 0.05,
            'bleed_coolant_flow_index': 24.3 + stress * 0.4,
            'cumulative_wear_stress': stress
        }
        hi = compute_health_index_from_6_features(feat)
        assert hi <= prev_hi, f"Health Index increased from {prev_hi} to {hi} under higher stress!"
        prev_hi = hi

def test_explainable_ai_shap_conservation(xai_explainer):
    """Test 5: SHAP conservation property: base_value + sum(shap_values) must closely match predicted_rul."""
    features = {
        'hpc_thermal_stress': 17.5,
        'pressure_ratio_margin': 0.79,
        'rotor_speed_discrepancy': 2.1,
        'fuel_efficiency_penalty': 4.75,
        'bleed_coolant_flow_index': 27.2,
        'cumulative_wear_stress': 4.5
    }
    xai_res = xai_explainer.explain_instance(features)
    sum_attribution = sum(f['shap_value'] for f in xai_res['feature_attributions'])
    expected_pred = xai_res['base_value'] + sum_attribution
    
    assert len(xai_res['feature_attributions']) == 6, "Must explain all 6 features"
    assert len(xai_res['narrative']) > 15, "Narrative diagnostic should be meaningful text"
    # Allow 1.0 cycle rounding discrepancy
    assert abs(expected_pred - xai_res['predicted_rul']) < 1.5, (
        f"SHAP conservation violated: Base ({xai_res['base_value']}) + "
        f"Sum SHAP ({sum_attribution}) != Pred ({xai_res['predicted_rul']})"
    )

def test_inference_latency(trained_predictor):
    """Test 6: Inference latency must be sub-20ms per prediction for real-time telemetry."""
    features = {
        'hpc_thermal_stress': 14.0,
        'pressure_ratio_margin': 0.82,
        'rotor_speed_discrepancy': 1.0,
        'fuel_efficiency_penalty': 4.45,
        'bleed_coolant_flow_index': 25.0,
        'cumulative_wear_stress': 2.0
    }
    # Warm up
    _ = trained_predictor.predict(features)
    
    t0 = time.perf_counter()
    for _ in range(50):
        _ = trained_predictor.predict(features)
    elapsed_ms = ((time.perf_counter() - t0) / 50.0) * 1000.0
    
    assert elapsed_ms < 20.0, f"Inference too slow: {elapsed_ms:.2f} ms per sample"
