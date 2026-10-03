"""
Model Training and Calibration Script
Executes end-to-end training, computes benchmark metrics, and saves model artifacts.
"""

import os
import json
from src.model import RULPredictor
from src.feature_selection import FeaturePipeline
from src.preprocessing import load_raw_cmapss

def main():
    print("=== STARTING NASA C-MAPSS MODEL TRAINING PIPELINE ===")
    
    # 1. Feature Pipeline Fitting
    print("\n[1/3] Fitting Feature Scaler and Pipeline...")
    raw_df = load_raw_cmapss('data/train_FD001.txt')
    pipeline = FeaturePipeline()
    pipeline.fit(raw_df)
    pipeline.save()
    print("Feature pipeline fitted and saved to models/feature_scaler.joblib")

    # 2. Train Regressors & Classifier
    print("\n[2/3] Training RUL, Health Index, and Diagnostic Classifiers...")
    predictor = RULPredictor()
    metrics = predictor.train('data/train_FD001.txt', save_artifacts=True)

    print("\n[3/3] Training Results and Benchmarks:")
    print(f"  • Health Index R² Score: {metrics['health_index_r2']} (Threshold: >= 0.98)")
    print(f"  • Health Index Norm Accuracy: {metrics['health_index_accuracy']}%")
    print(f"  • RUL R² Score: {metrics['rul_r2']}")
    print(f"  • RUL RMSE: {metrics['rul_rmse']} cycles")
    print(f"  • RUL MAE: {metrics['rul_mae']} cycles")
    print(f"  • RUL Prediction Accuracy: {metrics['rul_accuracy']}%")
    print(f"  • Health State Classification Accuracy: {metrics['state_classification_accuracy']}%")
    print(f"  • Overall System Prognostic Accuracy: {metrics['overall_system_accuracy']}%")
    print("\nArtifacts saved successfully in models/ directory.")

if __name__ == '__main__':
    main()
