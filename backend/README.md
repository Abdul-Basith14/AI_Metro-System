# BMRCL Passenger Demand Prediction - Backend API

Flask REST API for serving passenger demand predictions.

## 📁 Files Structure

```
backend/
├── app.py                          # Flask API server
├── generate_dataset.py             # Dataset generation script
├── train_model.py                  # Model training script
├── predict.py                      # Prediction utility (CLI)
├── requirements.txt                # Python dependencies
├── metro_passenger_data.csv        # Dataset (248,200 records)
├── passenger_prediction_model.pkl  # Trained ML model
├── station_encoder.pkl            # Encoders
├── day_encoder.pkl
├── weather_encoder.pkl
├── event_encoder.pkl
├── season_encoder.pkl
├── feature_columns.json           # Model features
└── station_info.json              # Station metadata
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Train Model (if not already trained)

```bash
# Generate dataset
python generate_dataset.py

# Train model
python train_model.py
```

### 3. Start API Server

```bash
python app.py
```

Server will start at `http://localhost:5000`

## 📡 API Endpoints

### **GET /**
API information and available endpoints

**Response:**
```json
{
  "message": "BMRCL Passenger Demand Prediction API",
  "version": "1.0.0",
  "endpoints": { ... }
}
```

### **GET /api/health**
Health check

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2026-03-07T14:30:00"
}
```

### **GET /api/stations**
Get list of all stations

**Response:**
```json
{
  "stations": [
    {
      "name": "Majestic",
      "capacity": 2500,
      "importance": 3
    },
    ...
  ]
}
```

### **POST /api/predict**
Single hour prediction

**Request Body:**
```json
{
  "station": "Majestic",
  "hour": 9,
  "day_of_week": "Monday",
  "weather": "Sunny",
  "temperature": 28,
  "event_type": "None",
  "previous_hour_passengers": 1200,
  "month": 3
}
```

**Response:**
```json
{
  "success": true,
  "prediction": {
    "station": "Majestic",
    "hour": "9:00",
    "day": "Monday",
    "predicted_passengers": 1285,
    "station_capacity": 2500,
    "congestion_level": 51,
    "status": "Low",
    "status_icon": "🟢",
    "recommended_action": "Normal operations",
    "weather": "Sunny",
    "temperature": 28,
    "event": "No Event"
  }
}
```

### **POST /api/predict/24hours**
24-hour forecast

**Request Body:**
```json
{
  "station": "MG Road",
  "day_of_week": "Friday",
  "weather": "Cloudy",
  "temperature": 26,
  "event_type": "Festival",
  "initial_passengers": 600,
  "month": 3
}
```

**Response:**
```json
{
  "success": true,
  "forecast": [
    {
      "hour": "6:00",
      "predicted_passengers": 842,
      "capacity": 2000,
      "congestion_level": 42,
      "status": "Low"
    },
    ...
  ],
  "summary": {
    "total_passengers": 22664,
    "average_per_hour": 1333,
    "peak_hour": "19:00",
    "peak_passengers": 1768,
    "high_congestion_hours": 1,
    "average_congestion": 66
  }
}
```

## 🧪 Test with curl

```bash
# Health check
curl http://localhost:5000/api/health

# Get stations
curl http://localhost:5000/api/stations

# Single prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "station": "Majestic",
    "hour": 9,
    "day_of_week": "Monday",
    "weather": "Sunny",
    "temperature": 28,
    "event_type": "None",
    "previous_hour_passengers": 1200
  }'

# 24-hour forecast
curl -X POST http://localhost:5000/api/predict/24hours \
  -H "Content-Type: application/json" \
  -d '{
    "station": "MG Road",
    "day_of_week": "Friday",
    "weather": "Cloudy",
    "temperature": 26,
    "event_type": "Festival",
    "initial_passengers": 600
  }'
```

## 🐍 Command Line Usage

You can also use the Python scripts directly:

```bash
# Make predictions via CLI
python predict.py
```

## 🔧 Model Information

- **Algorithm**: Random Forest Regressor (100 trees)
- **Accuracy**: 97.15% (R² Score)
- **Features**: 17 input features
- **Training Data**: 198,560 records
- **Test Data**: 49,640 records

## 📊 Parameters

### Station Names (40 total)
Majestic, MG Road, Indiranagar, Yeshwanthpur, Baiyappanahalli, Vidhana Soudha, Chickpet, Banashankari, Trinity, Cubbon Park, City Railway Station, Vijayanagar, Nagasandra, Rajajinagar, and more...

### Day of Week
Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday

### Weather Conditions
Sunny, Cloudy, Rain, Heavy Rain, Drizzle

### Event Types
None, Festival, Cricket Match, Concert, Conference, Holiday

### Temperature Range
15-40°C

### Operating Hours
6 AM to 11 PM (6-22)

## 🚀 Deployment

### Production Mode

```bash
# Install gunicorn
pip install gunicorn

# Run with gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Docker Deployment

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

## 📈 Model Performance

- **Test MAE**: 53.48 passengers
- **Test RMSE**: 78.40 passengers
- **Test R² Score**: 0.9715 (97.15% accuracy)

## 🔑 Environment Variables

```bash
FLASK_ENV=production
FLASK_DEBUG=0
PORT=5000
```

## 📝 License

Built for BMRCL Metro Operations
