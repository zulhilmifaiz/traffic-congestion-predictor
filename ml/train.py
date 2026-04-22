import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, f1_score, classification_report, confusion_matrix
from xgboost import XGBClassifier
import joblib
import os

# Load data
df = pd.read_csv("ml/data/traffic_data.csv")

# Encode categorical columns
le_weather = LabelEncoder()
le_location = LabelEncoder()
le_road = LabelEncoder()
le_target = LabelEncoder()

df["weather_enc"] = le_weather.fit_transform(df["weather"])
df["location_enc"] = le_location.fit_transform(df["location"])
df["road_type_enc"] = le_road.fit_transform(df["road_type"])
df["target"] = le_target.fit_transform(df["congestion_level"])

# Features and target
FEATURES = [
    "hour", "day_of_week", "is_weekend", "is_peak_hour",
    "is_public_holiday", "weather_enc", "location_enc", "road_type_enc"
]

X = df[FEATURES]
y = df["target"]

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print("Training Random Forest...")
rf = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
rf.fit(X_train, y_train)
rf_pred = rf.predict(X_test)
rf_acc = accuracy_score(y_test, rf_pred)
rf_f1 = f1_score(y_test, rf_pred, average="weighted")

print("Training XGBoost...")
xgb = XGBClassifier(n_estimators=100, random_state=42, eval_metric="mlogloss")
xgb.fit(X_train, y_train)
xgb_pred = xgb.predict(X_test)
xgb_acc = accuracy_score(y_test, xgb_pred)
xgb_f1 = f1_score(y_test, xgb_pred, average="weighted")

# Compare
print("\n========== MODEL COMPARISON ==========")
print(f"Random Forest  — Accuracy: {rf_acc:.4f} | F1: {rf_f1:.4f}")
print(f"XGBoost        — Accuracy: {xgb_acc:.4f} | F1: {xgb_f1:.4f}")

# Select best model
if rf_acc >= xgb_acc:
    best_model = rf
    best_name = "RandomForest"
    print("\nBest model: Random Forest")
else:
    best_model = xgb
    best_name = "XGBoost"
    print("\nBest model: XGBoost")

print("\nClassification Report:")
best_pred = rf_pred if best_name == "RandomForest" else xgb_pred
print(classification_report(y_test, best_pred, target_names=le_target.classes_))

# Save model and encoders
os.makedirs("ml/models", exist_ok=True)
joblib.dump(best_model, "ml/models/best_model.joblib")
joblib.dump(le_weather, "ml/models/le_weather.joblib")
joblib.dump(le_location, "ml/models/le_location.joblib")
joblib.dump(le_road, "ml/models/le_road.joblib")
joblib.dump(le_target, "ml/models/le_target.joblib")
joblib.dump(FEATURES, "ml/models/features.joblib")

print(f"\nModel and encoders saved to ml/models/")
