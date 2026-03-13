import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

# Set random seed for reproducibility
np.random.seed(42)
random.seed(42)

# Define BMRCL stations (major stations across Purple and Green lines)
stations = [
    'Baiyappanahalli', 'Swami Vivekananda Road', 'Indiranagar', 'Halasuru',
    'Trinity', 'MG Road', 'Cubbon Park', 'Vidhana Soudha', 'Sir M Visvesvaraya',
    'Majestic', 'City Railway Station', 'Magadi Road', 'Hosahalli',
    'Vijayanagar', 'Attiguppe', 'Deepanjali Nagar', 'Mysore Road',
    'Nagasandra', 'Dasarahalli', 'Jalahalli', 'Peenya Industry', 'Peenya',
    'Goraguntepalya', 'Yeshwanthpur', 'Sandal Soap Factory', 'Mahalakshmi',
    'Rajajinagar', 'Kuvempu Road', 'Srirampura', 'Mantri Square',
    'Chickpet', 'KR Market', 'National College', 'Lalbagh', 'South End Circle',
    'Jayanagar', 'RV Road', 'Banashankari', 'JP Nagar', 'Yelachenahalli'
]

# Station characteristics (capacity and base demand)
station_info = {
    'Majestic': {'capacity': 2500, 'base_demand': 1800, 'importance': 'high'},
    'MG Road': {'capacity': 2000, 'base_demand': 1500, 'importance': 'high'},
    'Indiranagar': {'capacity': 1500, 'base_demand': 1000, 'importance': 'medium'},
    'Yeshwanthpur': {'capacity': 1800, 'base_demand': 1200, 'importance': 'high'},
    'Baiyappanahalli': {'capacity': 1200, 'base_demand': 800, 'importance': 'medium'},
    'Vidhana Soudha': {'capacity': 1600, 'base_demand': 1100, 'importance': 'medium'},
    'Chickpet': {'capacity': 1400, 'base_demand': 900, 'importance': 'medium'},
    'Banashankari': {'capacity': 1500, 'base_demand': 1000, 'importance': 'medium'},
}

# Fill in default values for other stations
for station in stations:
    if station not in station_info:
        station_info[station] = {
            'capacity': random.randint(800, 1200),
            'base_demand': random.randint(400, 800),
            'importance': 'low'
        }

# Weather conditions
weather_conditions = ['Sunny', 'Cloudy', 'Rain', 'Heavy Rain', 'Drizzle']
weather_impact = {'Sunny': 1.0, 'Cloudy': 0.95, 'Rain': 0.85, 'Heavy Rain': 0.7, 'Drizzle': 0.9}

# Days of week
days_of_week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

# Event types
event_types = ['None', 'Festival', 'Cricket Match', 'Concert', 'Conference', 'Holiday']
event_impact = {'None': 1.0, 'Festival': 1.3, 'Cricket Match': 1.4, 'Concert': 1.35, 'Conference': 1.2, 'Holiday': 0.6}

# Generate dataset
data = []
start_date = datetime(2024, 1, 1)
num_days = 365  # One year of data
num_records = 0

print("Generating dataset...")
print(f"Stations: {len(stations)}")
print(f"Days: {num_days}")
print(f"Hours per day: 17 (6 AM - 11 PM)")
print(f"Expected records: {len(stations) * num_days * 17:,}")
print()

for day in range(num_days):
    if day % 30 == 0:
        print(f"Processing day {day+1}/{num_days}...")
    
    current_date = start_date + timedelta(days=day)
    day_of_week = days_of_week[current_date.weekday()]
    
    # Determine weather for the day
    if current_date.month in [6, 7, 8, 9]:  # Monsoon season
        weather = random.choices(weather_conditions, weights=[0.2, 0.2, 0.3, 0.15, 0.15])[0]
    else:
        weather = random.choices(weather_conditions, weights=[0.5, 0.3, 0.1, 0.05, 0.05])[0]
    
    # Random event (10% chance)
    event = random.choices(event_types, weights=[0.7, 0.05, 0.05, 0.05, 0.1, 0.05])[0]
    
    # Generate hourly data for each station
    for station in stations:
        station_data = station_info[station]
        
        # Operating hours: 6 AM to 11 PM
        for hour in range(6, 23):
            # Time-based demand patterns
            if hour in [7, 8, 9]:  # Morning peak
                time_factor = 1.6
            elif hour in [17, 18, 19]:  # Evening peak
                time_factor = 1.7
            elif hour in [12, 13]:  # Lunch time
                time_factor = 1.2
            elif hour in [6, 22]:  # Early morning / late night
                time_factor = 0.4
            else:
                time_factor = 0.8
            
            # Day of week factor
            if day_of_week in ['Saturday', 'Sunday']:
                day_factor = 0.7
            else:
                day_factor = 1.0
            
            # Calculate base passengers
            base_passengers = station_data['base_demand'] * time_factor * day_factor
            
            # Apply weather impact
            base_passengers *= weather_impact[weather]
            
            # Apply event impact
            base_passengers *= event_impact[event]
            
            # Add randomness (±20%)
            noise = random.uniform(-0.2, 0.2)
            current_passengers = int(base_passengers * (1 + noise))
            
            # Ensure non-negative
            current_passengers = max(0, current_passengers)
            
            # Calculate previous hour passengers
            if hour > 6:
                prev_hour_factor = random.uniform(0.8, 1.2)
                previous_hour_passengers = int(current_passengers * prev_hour_factor)
            else:
                previous_hour_passengers = int(current_passengers * 0.5)
            
            # Temperature (Celsius)
            if current_date.month in [3, 4, 5]:  # Summer
                temperature = random.randint(28, 38)
            elif current_date.month in [12, 1, 2]:  # Winter
                temperature = random.randint(15, 25)
            else:
                temperature = random.randint(22, 32)
            
            # Is holiday
            is_holiday = 1 if event == 'Holiday' else 0
            
            # Is weekend
            is_weekend = 1 if day_of_week in ['Saturday', 'Sunday'] else 0
            
            # Is event
            is_event = 0 if event == 'None' else 1
            
            # Congestion flag
            congestion_threshold = station_data['capacity'] * 0.85
            is_congested = 1 if current_passengers > congestion_threshold else 0
            
            # Station importance encoding
            importance_map = {'high': 3, 'medium': 2, 'low': 1}
            station_importance = importance_map[station_data['importance']]
            
            # Create record
            record = {
                'record_id': num_records + 1,
                'date': current_date.strftime('%Y-%m-%d'),
                'station_id': station,
                'station_capacity': station_data['capacity'],
                'station_importance': station_importance,
                'hour': hour,
                'day_of_week': day_of_week,
                'is_weekend': is_weekend,
                'is_holiday': is_holiday,
                'month': current_date.month,
                'season': 'Summer' if current_date.month in [3,4,5] else 'Winter' if current_date.month in [12,1,2] else 'Monsoon' if current_date.month in [6,7,8,9] else 'Autumn',
                'weather': weather,
                'temperature': temperature,
                'event_type': event,
                'is_event': is_event,
                'previous_hour_passengers': previous_hour_passengers,
                'passenger_count': current_passengers,
                'is_congested': is_congested,
                'congestion_level': min(100, int((current_passengers / station_data['capacity']) * 100))
            }
            
            data.append(record)
            num_records += 1

# Create DataFrame
print("\nCreating DataFrame...")
df = pd.DataFrame(data)

# Add some derived features
df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
df['day_of_week_num'] = df['day_of_week'].map({
    'Monday': 0, 'Tuesday': 1, 'Wednesday': 2, 'Thursday': 3,
    'Friday': 4, 'Saturday': 5, 'Sunday': 6
})

# Save to CSV
output_file = 'metro_passenger_data.csv'
print(f"Saving to {output_file}...")
df.to_csv(output_file, index=False)

print("\n" + "="*80)
print("Dataset created successfully!")
print("="*80)
print(f"Total records: {len(df):,}")
print(f"Date range: {df['date'].min()} to {df['date'].max()}")
print(f"Number of stations: {df['station_id'].nunique()}")
print(f"\nDataset columns ({len(df.columns)}):")
for i, col in enumerate(df.columns, 1):
    print(f"  {i:2d}. {col}")

print(f"\nSample statistics:")
print(f"  Average passengers per hour: {df['passenger_count'].mean():.2f}")
print(f"  Max passengers: {df['passenger_count'].max()}")
print(f"  Min passengers: {df['passenger_count'].min()}")
print(f"  Median passengers: {df['passenger_count'].median():.2f}")
print(f"  Congestion rate: {(df['is_congested'].sum() / len(df) * 100):.2f}%")

print(f"\nFirst 5 records:")
print(df.head().to_string())

print("\n" + "="*80)
