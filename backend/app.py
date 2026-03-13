"""
BMRCL Passenger Demand Prediction API
Flask REST API for serving predictions
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import json
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend access

# Load model and encoders on startup
print("Loading model and encoders...")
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

print("✓ Model loaded successfully!")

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

@app.route('/')
def home():
    """API home endpoint"""
    return jsonify({
        'message': 'BMRCL Passenger Demand Prediction API',
        'version': '1.0.0',
        'endpoints': {
            '/api/predict': 'POST - Single hour prediction',
            '/api/predict/24hours': 'POST - 24-hour forecast',
            '/api/stations': 'GET - List all stations',
            '/api/health': 'GET - Health check'
        }
    })

@app.route('/api/health')
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': True,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/stations')
def get_stations():
    """Get list of all stations with capacity info"""
    return jsonify({
        'stations': [
            {
                'name': station,
                'capacity': info['capacity'],
                'importance': info['importance']
            }
            for station, info in station_info.items()
        ]
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Single hour prediction
    
    Request body:
    {
        "station": "Majestic",
        "hour": 9,
        "day_of_week": "Monday",
        "weather": "Sunny",
        "temperature": 28,
        "event_type": "None",
        "previous_hour_passengers": 1200,
        "month": 3 (optional)
    }
    """
    try:
        data = request.json
        
        # Extract parameters
        station = data.get('station')
        hour = int(data.get('hour'))
        day_of_week = data.get('day_of_week')
        weather = data.get('weather')
        temperature = int(data.get('temperature'))
        event_type = data.get('event_type', 'None')
        previous_hour_passengers = int(data.get('previous_hour_passengers'))
        month = data.get('month', datetime.now().month)
        
        # Validate station
        if station not in station_info:
            return jsonify({
                'error': f'Invalid station. Available: {list(station_info.keys())[:5]}...'
            }), 400
        
        station_data = station_info[station]
        
        # Calculate derived features
        season = get_season(month)
        is_weekend = 1 if day_of_week in ['Saturday', 'Sunday'] else 0
        is_holiday = 1 if event_type == 'Holiday' else 0
        
        # Handle 'None' event type
        if event_type == 'None':
            event_type = le_event.classes_[0]
        
        is_event = 0 if pd.isna(event_type) or event_type == 'None' else 1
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
        
        # Create DataFrame
        input_df = pd.DataFrame([input_data])[feature_columns]
        
        # Make prediction
        prediction = model.predict(input_df)[0]
        
        # Calculate congestion
        capacity = station_data['capacity']
        congestion_level = min(100, int((prediction / capacity) * 100))
        
        if congestion_level > 85:
            status = 'High'
            status_icon = '🔴'
            action = 'Deploy extra staff, increase train frequency'
        elif congestion_level > 60:
            status = 'Medium'
            status_icon = '🟡'
            action = 'Monitor closely, prepare for potential congestion'
        else:
            status = 'Low'
            status_icon = '🟢'
            action = 'Normal operations'
        
        # Return result
        return jsonify({
            'success': True,
            'prediction': {
                'station': station,
                'hour': f"{hour}:00",
                'day': day_of_week,
                'predicted_passengers': int(prediction),
                'station_capacity': capacity,
                'congestion_level': congestion_level,
                'status': status,
                'status_icon': status_icon,
                'recommended_action': action,
                'weather': weather,
                'temperature': temperature,
                'event': event_type if not pd.isna(event_type) else 'No Event'
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/predict/24hours', methods=['POST'])
def predict_24_hours():
    """
    24-hour forecast
    
    Request body:
    {
        "station": "MG Road",
        "day_of_week": "Friday",
        "weather": "Cloudy",
        "temperature": 26,
        "event_type": "Festival",
        "initial_passengers": 600,
        "month": 3 (optional)
    }
    """
    try:
        data = request.json
        
        station = data.get('station')
        day_of_week = data.get('day_of_week')
        weather = data.get('weather')
        temperature = int(data.get('temperature'))
        event_type = data.get('event_type', 'None')
        initial_passengers = int(data.get('initial_passengers', 600))
        month = data.get('month', datetime.now().month)
        
        predictions = []
        previous_passengers = initial_passengers
        
        for hour in range(6, 23):
            # Make prediction for each hour
            station_data = station_info[station]
            season = get_season(month)
            is_weekend = 1 if day_of_week in ['Saturday', 'Sunday'] else 0
            is_holiday = 1 if event_type == 'Holiday' else 0
            
            if event_type == 'None':
                event_type = le_event.classes_[0]
            
            is_event = 0 if pd.isna(event_type) or event_type == 'None' else 1
            hour_sin = np.sin(2 * np.pi * hour / 24)
            hour_cos = np.cos(2 * np.pi * hour / 24)
            day_of_week_num = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 
                               'Friday', 'Saturday', 'Sunday'].index(day_of_week)
            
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
                'previous_hour_passengers': previous_passengers,
                'hour_sin': hour_sin,
                'hour_cos': hour_cos,
                'day_of_week_num': day_of_week_num
            }
            
            input_df = pd.DataFrame([input_data])[feature_columns]
            prediction = model.predict(input_df)[0]
            
            capacity = station_data['capacity']
            congestion_level = min(100, int((prediction / capacity) * 100))
            
            if congestion_level > 85:
                status = 'High'
            elif congestion_level > 60:
                status = 'Medium'
            else:
                status = 'Low'
            
            predictions.append({
                'hour': f"{hour}:00",
                'predicted_passengers': int(prediction),
                'capacity': capacity,
                'congestion_level': congestion_level,
                'status': status
            })
            
            previous_passengers = int(prediction)
        
        # Calculate summary
        total_passengers = sum(p['predicted_passengers'] for p in predictions)
        avg_passengers = total_passengers / len(predictions)
        peak = max(predictions, key=lambda x: x['predicted_passengers'])
        congestion_hours = sum(1 for p in predictions if p['congestion_level'] > 85)
        
        return jsonify({
            'success': True,
            'forecast': predictions,
            'summary': {
                'total_passengers': total_passengers,
                'average_per_hour': int(avg_passengers),
                'peak_hour': peak['hour'],
                'peak_passengers': peak['predicted_passengers'],
                'high_congestion_hours': congestion_hours,
                'average_congestion': int(sum(p['congestion_level'] for p in predictions) / len(predictions))
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    print("\n" + "="*60)
    print("BMRCL Passenger Demand Prediction API")
    print("="*60)
    print("Server starting on http://localhost:5000")
    print("API Documentation: http://localhost:5000")
    print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
