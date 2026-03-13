import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import json
import os

# Load dataset
print("="*80)
print("BMRCL PASSENGER DEMAND PREDICTION - MODEL TRAINING")
print("="*80)
print("\nLoading dataset...")

if not os.path.exists('metro_passenger_data.csv'):
    print("ERROR: Dataset not found!")
    print("Please run 'python generate_dataset.py' first to create the dataset.")
    exit(1)

df = pd.read_csv('metro_passenger_data.csv')
print(f"Dataset loaded: {len(df):,} records")

# Feature engineering
print("\nPreparing features...")

# Encode categorical variables
le_station = LabelEncoder()
le_day = LabelEncoder()
le_weather = LabelEncoder()
le_event = LabelEncoder()
le_season = LabelEncoder()

df['station_encoded'] = le_station.fit_transform(df['station_id'])
df['day_encoded'] = le_day.fit_transform(df['day_of_week'])
df['weather_encoded'] = le_weather.fit_transform(df['weather'])
df['event_encoded'] = le_event.fit_transform(df['event_type'])
df['season_encoded'] = le_season.fit_transform(df['season'])

# Define features for the model
feature_columns = [
    'station_encoded',
    'station_capacity',
    'station_importance',
    'hour',
    'day_encoded',
    'is_weekend',
    'is_holiday',
    'month',
    'season_encoded',
    'weather_encoded',
    'temperature',
    'event_encoded',
    'is_event',
    'previous_hour_passengers',
    'hour_sin',
    'hour_cos',
    'day_of_week_num'
]

X = df[feature_columns]
y = df['passenger_count']

# Split data
print("Splitting data into train and test sets (80/20 split)...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"Training set: {len(X_train):,} records")
print(f"Test set: {len(X_test):,} records")

# Train Random Forest model
print("\n" + "="*80)
print("Training Random Forest model...")
print("="*80)
print("Model parameters:")
print("  - n_estimators: 100")
print("  - max_depth: 20")
print("  - min_samples_split: 5")
print("  - min_samples_leaf: 2")
print("  - Using all CPU cores")
print("\nThis may take a few minutes...\n")

model = RandomForestRegressor(
    n_estimators=100,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1,
    verbose=1
)

model.fit(X_train, y_train)

# Make predictions
print("\n" + "="*80)
print("Evaluating model...")
print("="*80)
y_pred_train = model.predict(X_train)
y_pred_test = model.predict(X_test)

# Calculate metrics
train_mae = mean_absolute_error(y_train, y_pred_train)
train_rmse = np.sqrt(mean_squared_error(y_train, y_pred_train))
train_r2 = r2_score(y_train, y_pred_train)

test_mae = mean_absolute_error(y_test, y_pred_test)
test_rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))
test_r2 = r2_score(y_test, y_pred_test)

print("\n" + "="*80)
print("MODEL PERFORMANCE METRICS")
print("="*80)
print("\nTraining Set:")
print(f"  MAE (Mean Absolute Error):      {train_mae:8.2f} passengers")
print(f"  RMSE (Root Mean Squared Error): {train_rmse:8.2f} passengers")
print(f"  R² Score:                       {train_r2:8.4f} ({train_r2*100:.2f}% accuracy)")

print("\nTest Set:")
print(f"  MAE (Mean Absolute Error):      {test_mae:8.2f} passengers")
print(f"  RMSE (Root Mean Squared Error): {test_rmse:8.2f} passengers")
print(f"  R² Score:                       {test_r2:8.4f} ({test_r2*100:.2f}% accuracy)")

# Feature importance
feature_importance = pd.DataFrame({
    'feature': feature_columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

print("\n" + "="*80)
print("FEATURE IMPORTANCE (Top 10)")
print("="*80)
print(feature_importance.head(10).to_string(index=False))

# Save model and encoders
print("\n" + "="*80)
print("Saving model and encoders...")
print("="*80)
joblib.dump(model, 'passenger_prediction_model.pkl')
print("✓ Saved: passenger_prediction_model.pkl")

joblib.dump(le_station, 'station_encoder.pkl')
print("✓ Saved: station_encoder.pkl")

joblib.dump(le_day, 'day_encoder.pkl')
print("✓ Saved: day_encoder.pkl")

joblib.dump(le_weather, 'weather_encoder.pkl')
print("✓ Saved: weather_encoder.pkl")

joblib.dump(le_event, 'event_encoder.pkl')
print("✓ Saved: event_encoder.pkl")

joblib.dump(le_season, 'season_encoder.pkl')
print("✓ Saved: season_encoder.pkl")

# Save feature columns list
with open('feature_columns.json', 'w') as f:
    json.dump(feature_columns, f)
print("✓ Saved: feature_columns.json")

# Save station info
station_info_dict = {}
for station in df['station_id'].unique():
    station_data = df[df['station_id'] == station].iloc[0]
    station_info_dict[station] = {
        'capacity': int(station_data['station_capacity']),
        'importance': int(station_data['station_importance'])
    }

with open('station_info.json', 'w') as f:
    json.dump(station_info_dict, f, indent=2)
print("✓ Saved: station_info.json")

# Create sample predictions for next 24 hours
print("\n" + "="*80)
print("SAMPLE PREDICTIONS - Next 24 Hours at Major Stations")
print("="*80)

# Select a few major stations
major_stations = ['Majestic', 'MG Road', 'Indiranagar', 'Yeshwanthpur']
sample_predictions = []

for station in major_stations:
    station_data = df[df['station_id'] == station].iloc[-1]
    
    print(f"\n{station} (Capacity: {int(station_data['station_capacity'])}):")
    print(f"{'Time':<8} {'Predicted':<12} {'Congestion':<12} {'Status':<10}")
    print("-" * 48)
    
    for hour in range(6, 23, 2):  # Every 2 hours
        # Prepare input features
        sample_event = df['event_type'].iloc[0]
        
        input_data = {
            'station_encoded': le_station.transform([station])[0],
            'station_capacity': station_data['station_capacity'],
            'station_importance': station_data['station_importance'],
            'hour': hour,
            'day_encoded': le_day.transform(['Monday'])[0],
            'is_weekend': 0,
            'is_holiday': 0,
            'month': 12,
            'season_encoded': le_season.transform(['Winter'])[0],
            'weather_encoded': le_weather.transform(['Sunny'])[0],
            'temperature': 25,
            'event_encoded': le_event.transform([sample_event])[0],
            'is_event': 0,
            'previous_hour_passengers': int(station_data['passenger_count']),
            'hour_sin': np.sin(2 * np.pi * hour / 24),
            'hour_cos': np.cos(2 * np.pi * hour / 24),
            'day_of_week_num': 0
        }
        
        input_df = pd.DataFrame([input_data])
        prediction = model.predict(input_df)[0]
        
        capacity = station_data['station_capacity']
        congestion_level = min(100, int((prediction / capacity) * 100))
        
        if congestion_level > 85:
            status = "🔴 HIGH"
        elif congestion_level > 60:
            status = "🟡 MEDIUM"
        else:
            status = "🟢 LOW"
        
        print(f"{hour:02d}:00    {int(prediction):<12} {congestion_level}%{'':<8} {status}")
        
        sample_predictions.append({
            'station': station,
            'hour': hour,
            'predicted_passengers': int(prediction),
            'congestion_level': congestion_level
        })

print("\n" + "="*80)
print("✅ Model training completed successfully!")
print("="*80)
print("\nNext steps:")
print("1. Use 'python predict.py' to make custom predictions")
print("2. Load 'metro_dashboard.jsx' in React for visualization")
print("3. Review 'station_info.json' for station details")
print("\n" + "="*80)
