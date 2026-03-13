"""
BMRCL Passenger Demand Prediction Script
Real-time prediction using trained Random Forest model
"""

import pandas as pd
import numpy as np
import joblib
import json
import os
from datetime import datetime

def load_model_components():
    """Load trained model and encoders"""
    print("Loading model and encoders...")
    
    try:
        model = joblib.load('passenger_prediction_model.pkl')
        le_station = joblib.load('station_encoder.pkl')
        le_day = joblib.load('day_encoder.pkl')
        le_weather = joblib.load('weather_encoder.pkl')
        le_event = joblib.load('event_encoder.pkl')
        le_season = joblib.load('season_encoder.pkl')
        
        with open('station_info.json', 'r') as f:
            station_info = json.load(f)
        
        with open('feature_columns.json', 'r') as f:
            feature_columns = json.load(f)
        
        print("✓ Model loaded successfully!\n")
        
        return model, le_station, le_day, le_weather, le_event, le_season, station_info, feature_columns
    
    except FileNotFoundError as e:
        print(f"ERROR: Required file not found - {e}")
        print("\nPlease run the following commands first:")
        print("  1. python generate_dataset.py")
        print("  2. python train_model.py")
        exit(1)

# Load components
model, le_station, le_day, le_weather, le_event, le_season, station_info, feature_columns = load_model_components()

def get_season(month):
    """Determine season from month"""
    if month in [3, 4, 5]:
        return 'Summer'
    elif month in [6, 7, 8, 9]:
        return 'Monsoon'
    elif month in [12, 1, 2]:
        return 'Winter'
    else:
        return 'Autumn'

def predict_passengers(station, hour, day_of_week, weather, temperature, 
                       event_type, previous_hour_passengers, month=None):
    """
    Predict passenger count for given conditions
    
    Parameters:
    -----------
    station : str
        Station name (e.g., 'Majestic', 'MG Road')
    hour : int
        Hour of day (6-22)
    day_of_week : str
        Day name (e.g., 'Monday', 'Tuesday')
    weather : str
        Weather condition ('Sunny', 'Cloudy', 'Rain', 'Heavy Rain', 'Drizzle')
    temperature : int
        Temperature in Celsius
    event_type : str
        Event type ('None', 'Festival', 'Cricket Match', 'Concert', 'Conference', 'Holiday')
    previous_hour_passengers : int
        Number of passengers in previous hour
    month : int, optional
        Month number (1-12), defaults to current month
    
    Returns:
    --------
    dict with prediction results
    """
    
    # Get current month if not provided
    if month is None:
        month = datetime.now().month
    
    # Get station info
    if station not in station_info:
        available_stations = ', '.join(list(station_info.keys())[:5])
        raise ValueError(f"Station '{station}' not found. Available: {available_stations}...")
    
    station_data = station_info[station]
    
    # Calculate derived features
    season = get_season(month)
    is_weekend = 1 if day_of_week in ['Saturday', 'Sunday'] else 0
    is_holiday = 1 if event_type == 'Holiday' else 0
    
    # Handle 'None' event type - convert to NaN (no event)
    if event_type == 'None':
        event_type = np.nan
    
    is_event = 0 if pd.isna(event_type) else 1
    hour_sin = np.sin(2 * np.pi * hour / 24)
    hour_cos = np.cos(2 * np.pi * hour / 24)
    day_of_week_num = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 
                       'Friday', 'Saturday', 'Sunday'].index(day_of_week)
    
    # Prepare input features
    input_data = {
        'station_encoded': le_station.transform([station])[0],
        'station_capacity': station_data['capacity'],
        'station_importance': station_data['importance'],
        'hour': hour,
        'day_encoded': le_day.transform([day_of_week])[0],
        'is_weekend': is_weekend,
        'is_holiday': is_holiday,
        'month': month,
        'season_encoded': le_season.transform([season])[0],
        'weather_encoded': le_weather.transform([weather])[0],
        'temperature': temperature,
        'event_encoded': le_event.transform([event_type])[0],
        'is_event': is_event,
        'previous_hour_passengers': previous_hour_passengers,
        'hour_sin': hour_sin,
        'hour_cos': hour_cos,
        'day_of_week_num': day_of_week_num
    }
    
    # Create DataFrame with correct column order
    input_df = pd.DataFrame([input_data])[feature_columns]
    
    # Make prediction
    prediction = model.predict(input_df)[0]
    
    # Calculate congestion metrics
    capacity = station_data['capacity']
    congestion_level = min(100, int((prediction / capacity) * 100))
    
    if congestion_level > 85:
        status = 'High'
        color = '🔴'
        action = 'Deploy extra staff, increase train frequency'
    elif congestion_level > 60:
        status = 'Medium'
        color = '🟡'
        action = 'Monitor closely, prepare for potential congestion'
    else:
        status = 'Low'
        color = '🟢'
        action = 'Normal operations'
    
    # Return results
    return {
        'station': station,
        'hour': f"{hour}:00",
        'day': day_of_week,
        'predicted_passengers': int(prediction),
        'station_capacity': capacity,
        'congestion_level': congestion_level,
        'status': status,
        'status_icon': color,
        'recommended_action': action,
        'weather': weather,
        'temperature': temperature,
        'event': event_type
    }

def predict_24_hours(station, day_of_week, weather, temperature, event_type, 
                     initial_passengers=600, month=None):
    """
    Predict passenger count for next 24 hours (6 AM to 11 PM)
    
    Returns list of hourly predictions
    """
    
    predictions = []
    previous_passengers = initial_passengers
    
    for hour in range(6, 23):
        result = predict_passengers(
            station=station,
            hour=hour,
            day_of_week=day_of_week,
            weather=weather,
            temperature=temperature,
            event_type=event_type,
            previous_hour_passengers=previous_passengers,
            month=month
        )
        
        predictions.append(result)
        previous_passengers = result['predicted_passengers']
    
    return predictions

def print_prediction_table(predictions):
    """Print formatted prediction table"""
    
    print("\n" + "="*120)
    print(f"{'Hour':<8} {'Passengers':<12} {'Capacity':<10} {'Congestion':<12} {'Status':<15} {'Action Required':<50}")
    print("="*120)
    
    for pred in predictions:
        print(f"{pred['hour']:<8} {pred['predicted_passengers']:<12} "
              f"{pred['station_capacity']:<10} {pred['congestion_level']}%{'':<8} "
              f"{pred['status_icon']} {pred['status']:<12} {pred['recommended_action']:<50}")
    
    print("="*120)
    
    # Summary statistics
    total_passengers = sum(p['predicted_passengers'] for p in predictions)
    avg_passengers = total_passengers / len(predictions)
    peak = max(predictions, key=lambda x: x['predicted_passengers'])
    congestion_hours = sum(1 for p in predictions if p['congestion_level'] > 85)
    
    print(f"\n📊 Summary Statistics:")
    print(f"  • Total predicted passengers: {total_passengers:,}")
    print(f"  • Average per hour: {int(avg_passengers):,}")
    print(f"  • Peak hour: {peak['hour']} with {peak['predicted_passengers']:,} passengers")
    print(f"  • High congestion hours (>85%): {congestion_hours}")
    print(f"  • Average congestion: {int(sum(p['congestion_level'] for p in predictions) / len(predictions))}%")

# Example usage
if __name__ == "__main__":
    print("\n" + "="*80)
    print("BMRCL PASSENGER DEMAND PREDICTION SYSTEM")
    print("="*80)
    
    # Example 1: Single hour prediction
    print("\n📊 Example 1: Single Hour Prediction")
    print("-" * 80)
    
    result = predict_passengers(
        station='Majestic',
        hour=9,
        day_of_week='Monday',
        weather='Sunny',
        temperature=28,
        event_type='None',
        previous_hour_passengers=1200
    )
    
    print(f"\n🏢 Station: {result['station']}")
    print(f"🕐 Time: {result['hour']}")
    print(f"📅 Day: {result['day']}")
    print(f"🌤️  Weather: {result['weather']} ({result['temperature']}°C)")
    print(f"🎉 Event: {result['event'] if not pd.isna(result['event']) else 'No Event'}")
    print(f"\n{result['status_icon']} Predicted Passengers: {result['predicted_passengers']:,}")
    print(f"📊 Station Capacity: {result['station_capacity']:,}")
    print(f"📈 Congestion Level: {result['congestion_level']}%")
    print(f"⚠️  Status: {result['status']}")
    print(f"💡 Recommended Action: {result['recommended_action']}")
    
    # Example 2: 24-hour forecast
    print("\n\n📈 Example 2: 24-Hour Forecast for MG Road")
    print("-" * 80)
    
    forecast = predict_24_hours(
        station='MG Road',
        day_of_week='Friday',
        weather='Cloudy',
        temperature=26,
        event_type='Festival'
    )
    
    print_prediction_table(forecast)
    
    # Example 3: Compare multiple stations
    print("\n\n🏢 Example 3: Station Comparison (Morning Peak - 9 AM)")
    print("-" * 80)
    
    stations = ['Majestic', 'MG Road', 'Indiranagar', 'Yeshwanthpur', 'Banashankari']
    comparisons = []
    
    for station in stations:
        result = predict_passengers(
            station=station,
            hour=9,
            day_of_week='Monday',
            weather='Sunny',
            temperature=27,
            event_type='None',
            previous_hour_passengers=800
        )
        comparisons.append(result)
    
    # Sort by predicted passengers
    comparisons.sort(key=lambda x: x['predicted_passengers'], reverse=True)
    
    print(f"\n{'Rank':<6} {'Station':<20} {'Passengers':<12} {'Congestion':<12} {'Status':<10}")
    print("-" * 60)
    for i, comp in enumerate(comparisons, 1):
        print(f"{i:<6} {comp['station']:<20} {comp['predicted_passengers']:<12} "
              f"{comp['congestion_level']}%{'':<8} {comp['status_icon']} {comp['status']}")
    
    print("\n" + "="*80)
    print("✅ Prediction completed successfully!")
    print("="*80)
    print("\n💡 Usage Tips:")
    print("  • Import this module: from predict import predict_passengers, predict_24_hours")
    print("  • Modify parameters to see different scenarios")
    print("  • Use the functions in your own scripts")
    print("="*80 + "\n")
