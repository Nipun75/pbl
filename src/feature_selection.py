"""
Feature Selection and Scaling Module
Extracts and normalizes the 6 engineered features for downstream ML and XAI algorithms.
"""

import os
import joblib
import pandas as pd
from typing import Tuple, List, Optional
from sklearn.preprocessing import RobustScaler
from src.feaenginerring import ENGINEERED_FEATURE_NAMES, compute_6_features
from src.imputation import clean_and_impute

SCALER_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'feature_scaler.joblib')

class FeaturePipeline:
    def __init__(self):
        self.feature_names: List[str] = ENGINEERED_FEATURE_NAMES
        self.scaler: RobustScaler = RobustScaler()
        self.is_fitted: bool = False

    def fit(self, df_raw: pd.DataFrame) -> 'FeaturePipeline':
        """
        Fits robust scaler on the 6 engineered features derived from raw 26 features.
        """
        df_clean = clean_and_impute(df_raw)
        df_6 = compute_6_features(df_clean)
        self.scaler.fit(df_6[self.feature_names])
        self.is_fitted = True
        return self

    def transform(self, df_raw: pd.DataFrame) -> pd.DataFrame:
        """
        Converts 26 raw features -> 6 engineered features -> scaled feature values.
        """
        df_clean = clean_and_impute(df_raw)
        df_6 = compute_6_features(df_clean)
        return df_6[self.feature_names]

    def transform_scaled(self, df_raw: pd.DataFrame) -> pd.DataFrame:
        """
        Transforms and applies robust scaling.
        """
        df_6 = self.transform(df_raw)
        if not self.is_fitted:
            raise RuntimeError("FeaturePipeline must be fitted or loaded before transform_scaled.")
        scaled_vals = self.scaler.transform(df_6)
        return pd.DataFrame(scaled_vals, columns=self.feature_names, index=df_6.index)

    def save(self, path: Optional[str] = None) -> None:
        save_path = path or SCALER_PATH
        os.makedirs(os.path.dirname(save_path), exist_ok=True)
        joblib.dump(self.scaler, save_path)

    def load(self, path: Optional[str] = None) -> 'FeaturePipeline':
        load_path = path or SCALER_PATH
        if os.path.exists(load_path):
            self.scaler = joblib.load(load_path)
            self.is_fitted = True
        return self
