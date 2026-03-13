import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, AlertTriangle, CheckCircle, Activity, Calendar, MapPin, Clock, Users, Zap, Home, BarChart3, Route, DollarSign, Eye, Train, Menu as MenuIcon } from 'lucide-react';

const STATIONS = [
  'Majestic', 'MG Road', 'Indiranagar', 'Yeshwanthpur', 'Baiyappanahalli',
  'Vidhana Soudha', 'Chickpet', 'Banashankari', 'Trinity', 'Cubbon Park',
  'City Railway Station', 'Vijayanagar', 'Nagasandra', 'Rajajinagar'
];

const WEATHER_CONDITIONS = ['Sunny', 'Cloudy', 'Rain', 'Heavy Rain', 'Drizzle'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const EVENT_TYPES = ['None', 'Festival', 'Cricket Match', 'Concert', 'Conference', 'Holiday'];

// Station capacity mapping
const STATION_CAPACITY = {
  'Majestic': 2500, 'MG Road': 2000, 'Indiranagar': 1500, 'Yeshwanthpur': 1800,
  'Baiyappanahalli': 1200, 'Vidhana Soudha': 1600, 'Chickpet': 1400,
  'Banashankari': 1500, 'Trinity': 1000, 'Cubbon Park': 1100,
  'City Railway Station': 1300, 'Vijayanagar': 900, 'Nagasandra': 1000,
  'Rajajinagar': 950
};

// Simplified prediction model (client-side approximation)
const predictPassengers = (station, hour, day, weather, event, prevHour, temp) => {
  const capacity = STATION_CAPACITY[station] || 1000;
  let base = capacity * 0.6;
  
  // Time factors
  if (hour >= 7 && hour <= 9) base *= 1.6; // Morning peak
  else if (hour >= 17 && hour <= 19) base *= 1.7; // Evening peak
  else if (hour >= 12 && hour <= 13) base *= 1.2; // Lunch
  else if (hour < 7 || hour > 21) base *= 0.4; // Off-peak
  else base *= 0.8;
  
  // Day factors
  if (day === 'Saturday' || day === 'Sunday') base *= 0.7;
  
  // Weather impact
  if (weather === 'Rain') base *= 0.85;
  else if (weather === 'Heavy Rain') base *= 0.7;
  else if (weather === 'Drizzle') base *= 0.9;
  
  // Event impact
  if (event === 'Festival') base *= 1.3;
  else if (event === 'Cricket Match') base *= 1.4;
  else if (event === 'Concert') base *= 1.35;
  else if (event === 'Conference') base *= 1.2;
  else if (event === 'Holiday') base *= 0.6;
  
  // Previous hour influence
  const prevInfluence = prevHour * 0.3;
  base = base * 0.7 + prevInfluence;
  
  // Random variation
  const variation = (Math.random() - 0.5) * 0.15;
  let prediction = Math.round(base * (1 + variation));
  
  return Math.max(50, Math.min(prediction, capacity * 1.2));
};

// Format time with AM/PM - Helper function for all components
const formatTime = (hour) => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:00 ${period}`;
};

const MetroDashboard = () => {
  const [selectedStation, setSelectedStation] = useState('Majestic');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedWeather, setSelectedWeather] = useState('Sunny');
  const [selectedEvent, setSelectedEvent] = useState('None');
  const [temperature, setTemperature] = useState(25);
  const [selectedTime, setSelectedTime] = useState(9); // New: selected time
  const [activeTab, setActiveTab] = useState('forecast');
  const [activeModule, setActiveModule] = useState('prediction'); // New: for menu navigation
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Generate forecast data
  const generateHourlyForecast = () => {
    const data = [];
    let prevPassengers = 600;
    
    for (let hour = 6; hour < 23; hour++) {
      const predicted = predictPassengers(
        selectedStation, hour, selectedDay, selectedWeather, 
        selectedEvent, prevPassengers, temperature
      );
      
      const capacity = STATION_CAPACITY[selectedStation];
      const congestionLevel = Math.min(100, Math.round((predicted / capacity) * 100));
      const status = congestionLevel > 85 ? 'High' : congestionLevel > 60 ? 'Medium' : 'Low';
      
      data.push({
        hour: formatTime(hour),
        hourDisplay: `${hour}:00`,
        hourNum: hour,
        predicted,
        capacity,
        congestionLevel,
        status
      });
      
      prevPassengers = predicted;
    }
    
    return data;
  };
  
  // Generate multi-station comparison
  const generateStationComparison = () => {
    const hour = 9; // Peak morning hour
    return STATIONS.slice(0, 10).map(station => {
      const predicted = predictPassengers(
        station, hour, selectedDay, selectedWeather, 
        selectedEvent, 800, temperature
      );
      const capacity = STATION_CAPACITY[station];
      const congestionLevel = Math.min(100, Math.round((predicted / capacity) * 100));
      
      return {
        station: station.length > 15 ? station.substring(0, 13) + '...' : station,
        fullName: station,
        predicted,
        capacity,
        congestionLevel
      };
    }).sort((a, b) => b.predicted - a.predicted);
  };
  
  // Generate weekly pattern
  const generateWeeklyPattern = () => {
    const hour = 9;
    return DAYS.map(day => {
      const predicted = predictPassengers(
        selectedStation, hour, day, selectedWeather,
        day === 'Friday' ? 'Festival' : 'None', 800, temperature
      );
      
      return {
        day: day.substring(0, 3),
        fullDay: day,
        passengers: predicted
      };
    });
  };
  
  // Generate congestion distribution
  const generateCongestionDistribution = () => {
    const forecast = generateHourlyForecast();
    const low = forecast.filter(d => d.status === 'Low').length;
    const medium = forecast.filter(d => d.status === 'Medium').length;
    const high = forecast.filter(d => d.status === 'High').length;
    
    return [
      { name: 'Low', value: low, color: '#10b981' },
      { name: 'Medium', value: medium, color: '#f59e0b' },
      { name: 'High', value: high, color: '#ef4444' }
    ];
  };
  
  // Get status for selected time
  const getTimeStatus = () => {
    const prevPassengers = selectedTime > 6 ? 600 : 300;
    const predicted = predictPassengers(
      selectedStation, selectedTime, selectedDay, selectedWeather, 
      selectedEvent, prevPassengers, temperature
    );
    
    const capacity = STATION_CAPACITY[selectedStation];
    const congestionLevel = Math.min(100, Math.round((predicted / capacity) * 100));
    const status = congestionLevel > 85 ? 'High' : congestionLevel > 60 ? 'Medium' : 'Low';
    const available = Math.max(0, capacity - predicted);
    
    return {
      time: formatTime(selectedTime),
      predicted: Math.round(predicted),
      capacity,
      congestionLevel,
      status,
      available
    };
  };
  
  const hourlyForecast = generateHourlyForecast();
  const stationComparison = generateStationComparison();
  const weeklyPattern = generateWeeklyPattern();
  const congestionDist = generateCongestionDistribution();
  const currentTimeStatus = getTimeStatus();
  
  // Calculate summary metrics
  const avgPassengers = Math.round(hourlyForecast.reduce((sum, d) => sum + d.predicted, 0) / hourlyForecast.length);
  const peakHour = hourlyForecast.reduce((max, d) => d.predicted > max.predicted ? d : max);
  const congestionHours = hourlyForecast.filter(d => d.congestionLevel > 85).length;
  const capacity = STATION_CAPACITY[selectedStation];

  // Menu configuration with 5 objectives
  const menuItems = [
    { id: 'prediction', icon: <Activity size={20} />, title: 'Demand Forecasting', color: '#8B5CF6' },
    { id: 'fare', icon: <DollarSign size={20} />, title: 'Dynamic Fare Options', color: '#F59E0B' },
    { id: 'alerts', icon: <AlertTriangle size={20} />, title: 'Smart Alerts', color: '#EF4444' },
    { id: 'routes', icon: <Route size={20} />, title: 'Network Optimization', color: '#06B6D4' },
    { id: 'monitoring', icon: <Eye size={20} />, title: 'Live Operations Monitor', color: '#10B981' },
    { id: 'crowd', icon: <Users size={20} />, title: 'Crowd Management', color: '#F59E0B' }
  ];
  
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #ffffff 0%, #e2fbe8 25%, #f1e9fe 50%, #e2fbe8 75%, #ffffff 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      color: '#1e293b',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated 3D Background Elements */}
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes float2 {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          50% { transform: translateY(-30px) translateX(20px) rotate(270deg); }
        }
        @keyframes float3 {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          50% { transform: translateY(20px) translateX(-20px) rotate(-180deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .menu-item:hover {
          transform: translateX(10px);
          background: rgba(16, 185, 129, 0.15) !important;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(139, 92, 246, 0.3);
          box-shadow: 0 12px 40px rgba(16, 185, 129, 0.15);
        }
        /* Style adjustments for lighter theme */
        .glass-card h2, .glass-card h3 { color: #1e293b; }
        .glass-card p { color: #475569; }
      `}</style>

      {/* 3D Floating Shapes Background (White+Green+Purple) */}
      <div style={{ position: 'absolute', width: '100%', height: '100%', overflow: 'hidden', zIndex: 0 }}>
        {/* Bangalore landscape background element */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, width: '100%', height: '400px',
          backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Vidhana_Soudha_illuminated.jpg/1200px-Vidhana_Soudha_illuminated.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.05,
          filter: 'grayscale(50%)',
          zIndex: -1
        }} />
        
        {/* Green/Purple Circles */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: '300px', height: '300px', 
          background: 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, transparent 70%)', 
          borderRadius: '50%', animation: 'float 8s ease-in-out infinite', filter: 'blur(30px)' }} />
        <div style={{ position: 'absolute', top: '60%', right: '10%', width: '400px', height: '400px', 
          background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)', 
          borderRadius: '50%', animation: 'float2 10s ease-in-out infinite', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '10%', left: '40%', width: '350px', height: '350px', 
          background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)', 
          borderRadius: '50%', animation: 'float3 12s ease-in-out infinite', filter: 'blur(35px)' }} />
        
        {/* Metro Rail Pattern */}
        <svg style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', 
          width: '80%', height: '80%', opacity: 0.2 }} viewBox="0 0 200 200">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#10b981" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="200" height="200" fill="url(#grid)" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(139,92,246,0.4)" strokeWidth="2" />
          <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
        </svg>

        {/* Bangalore Landmark Silhouettes */}
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', opacity: 0.08, fontSize: '180px' }}>
          🏛️
        </div>
        <div style={{ position: 'absolute', top: '15%', left: '15%', opacity: 0.08, fontSize: '140px' }}>
          🌴
        </div>
      </div>

      {/* Side Navigation Menu */}
      <div style={{
        position: 'fixed',
        left: menuOpen ? '0' : '-300px',
        top: '0',
        width: '280px',
        height: '100%',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(226,251,232,0.95) 100%)',
        backdropFilter: 'blur(20px)',
        borderRight: '2px solid rgba(16,185,129,0.3)',
        boxShadow: '4px 0 24px rgba(16,185,129,0.15)',
        transition: 'left 0.3s ease',
        zIndex: 1000,
        overflow: 'auto',
        color: '#1e293b'
      }}>
        {/* Logo Section */}
        <div style={{
          padding: '32px 24px',
          borderBottom: '1px solid rgba(139,92,246,0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <Train size={40} color="#10B981" strokeWidth={2.5} />
          </div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '800', color: '#1e293b' }}>
            BMRCL
          </h2>
          <p style={{ margin: 0, fontSize: '12px', opacity: 0.8, color: '#475569' }}>
            Bangalore Metro Rail Corporation
          </p>
          <div style={{ marginTop: '12px', padding: '8px', background: 'rgba(16,185,129,0.1)', borderRadius: '8px' }}>
            <p style={{ margin: 0, fontSize: '10px', fontWeight: '600', color: '#059669' }}>
              🇮🇳 Namma Metro | ನಮ್ಮ ಮೆಟ್ರೋ
            </p>
          </div>
        </div>

        {/* Menu Items */}
        <div style={{ padding: '24px 16px' }}>
          <p style={{ 
            fontSize: '11px', 
            fontWeight: '700', 
            color: '#8b5cf6', 
            textTransform: 'uppercase', 
            letterSpacing: '1px',
            marginBottom: '16px',
            paddingLeft: '12px'
          }}>
            Smart Metro Modules
          </p>
          {menuItems.map((item, index) => (
            <div
              key={item.id}
              className="menu-item"
              onClick={() => { setActiveModule(item.id); setMenuOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px 12px',
                margin: '8px 0',
                borderRadius: '12px',
                background: activeModule === item.id ? 'rgba(16,185,129,0.15)' : 'transparent',
                border: activeModule === item.id ? '2px solid rgba(16,185,129,0.5)' : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                animation: `slideIn 0.5s ease ${index * 0.1}s both`
              }}
            >
              <div style={{ 
                padding: '10px', 
                borderRadius: '10px', 
                background: item.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${item.color}40`,
                color: '#fff'
              }}>
                {item.icon}
              </div>
              <span style={{ 
                fontSize: '14px', 
                fontWeight: '600',
                color: activeModule === item.id ? '#059669' : '#475569'
              }}>
                {item.title}
              </span>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div style={{
          position: 'absolute',
          bottom: '0',
          width: '100%',
          padding: '20px',
          borderTop: '1px solid rgba(139,92,246,0.1)',
          background: 'rgba(255,255,255,0.5)'
        }}>
          <div style={{ fontSize: '11px', opacity: 0.8, lineHeight: '1.6', color: '#334155' }}>
            <p style={{ margin: '0 0 4px 0' }}>📍 <strong>Coverage:</strong> 73+ km | 66 Stations</p>
            <p style={{ margin: '0 0 4px 0' }}>👥 <strong>Daily Riders:</strong> 600,000+</p>
            <p style={{ margin: '0' }}>📊 <strong>System Accuracy:</strong> 97.15%</p>
          </div>
        </div>
      </div>

      {/* Menu Toggle Button */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        style={{
          position: 'fixed',
          top: '20px',
          left: menuOpen ? '300px' : '20px',
          zIndex: 1001,
          background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
          border: 'none',
          borderRadius: '12px',
          padding: '12px 16px',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 4px 16px rgba(139,92,246,0.4)',
          transition: 'all 0.3s ease',
          fontWeight: '600',
          fontSize: '14px'
        }}
      >
        <MenuIcon size={20} />
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      {/* Main Content Area */}
      <div style={{
        marginLeft: menuOpen ? '280px' : '0',
        transition: 'margin-left 0.3s ease',
        padding: '20px',
        paddingTop: '80px',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Module Content */}
        {activeModule === 'prediction' && <PredictionModule 
          selectedStation={selectedStation}
          setSelectedStation={setSelectedStation}
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          selectedWeather={selectedWeather}
          setSelectedWeather={setSelectedWeather}
          selectedEvent={selectedEvent}
          setSelectedEvent={setSelectedEvent}
          temperature={temperature}
          setTemperature={setTemperature}
          selectedTime={selectedTime}
          setSelectedTime={setSelectedTime}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hourlyForecast={hourlyForecast}
          stationComparison={stationComparison}
          weeklyPattern={weeklyPattern}
          congestionDist={congestionDist}
          avgPassengers={avgPassengers}
          peakHour={peakHour}
          congestionHours={congestionHours}
          capacity={capacity}
          currentTimeStatus={currentTimeStatus}
        />}
        
                {activeModule === 'fare' && <DynamicFareModule 
          currentTimeStatus={currentTimeStatus}
          hourlyForecast={hourlyForecast}
        />}

        {activeModule === 'alerts' && <SmartAlertsModule />}
        
        {activeModule === 'monitoring' && <ComingSoonModule 
          title="Operations Monitoring System"
          description="Track passenger flow, monitor station occupancy levels, and receive alerts for capacity management."
          icon={<Eye size={60} />}
          color="#10B981"
        />}
        
        {activeModule === 'routes' && <ComingSoonModule 
          title="Network Planning Module"
          description="Optimize train schedules, plan maintenance windows, and adjust service frequency based on demand."
          icon={<Route size={60} />}
          color="#06B6D4"
        />}
        
        {activeModule === 'crowd' && <ComingSoonModule 
          title="Passenger Flow Analysis"
          description="Identify congestion patterns, visualize crowd density, and plan resource allocation for peak hours."
          icon={<Users size={60} />}
          color="#F59E0B"
        />}
      </div>
    </div>
  );
};

// Coming Soon Module Component
const ComingSoonModule = ({ title, description, icon, color }) => (
  <div className="glass-card" style={{
    borderRadius: '24px',
    padding: '60px 40px',
    textAlign: 'center',
    maxWidth: '800px',
    margin: '0 auto'
  }}>
    <div style={{
      display: 'inline-block',
      padding: '30px',
      borderRadius: '24px',
      background: `linear-gradient(135deg, ${color}40, ${color}20)`,
      marginBottom: '32px',
      boxShadow: `0 8px 32px ${color}40`
    }}>
      {icon}
    </div>
    <h2 style={{ 
      fontSize: '32px', 
      fontWeight: '800', 
      marginBottom: '16px',
      background: `linear-gradient(135deg, ${color}, #8B5CF6)`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    }}>
      {title}
    </h2>
    <p style={{ 
      fontSize: '18px', 
      opacity: 0.8, 
      lineHeight: '1.8',
      marginBottom: '32px',
      color: '#e9d5ff'
    }}>
      {description}
    </p>
    <div style={{
      display: 'inline-block',
      padding: '16px 32px',
      borderRadius: '12px',
      background: 'rgba(139,92,246,0.2)',
      border: '2px solid rgba(139,92,246,0.5)',
      fontSize: '16px',
      fontWeight: '600',
      color: '#c4b5fd'
    }}>
      ⚙️ In Development | Coming Soon
    </div>
  </div>
);

// Helper Components
const MetricCard = ({ icon, title, value, subtitle, color }) => (
  <div className="glass-card" style={{
    borderRadius: '16px',
    padding: '24px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
      <div style={{ color: color }}>{icon}</div>
      <span style={{ fontSize: '13px', opacity: 0.7, fontWeight: '500' }}>{title}</span>
    </div>
    <div style={{ fontSize: '32px', fontWeight: '700', color: color, marginBottom: '4px' }}>
      {value}
    </div>
    <div style={{ fontSize: '12px', opacity: 0.6 }}>{subtitle}</div>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="glass-card" style={{
    borderRadius: '20px',
    padding: '24px'
  }}>
    <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600', color: '#334155' }}>
      {title}
    </h3>
    {children}
  </div>
);

const ActionCard = ({ icon, title, description, priority }) => (
  <div style={{
    background: 'rgba(139, 92, 246, 0.1)',
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid rgba(139, 92, 246, 0.3)',
    display: 'flex',
    alignItems: 'start',
    gap: '12px'
  }}>
    <div style={{ fontSize: '24px' }}>{icon}</div>
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <strong style={{ fontSize: '15px' }}>{title}</strong>
        <span style={{
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '11px',
          fontWeight: '600',
          background: priority === 'High' ? '#ef4444' : priority === 'Medium' ? '#f59e0b' : '#8B5CF6'
        }}>
          {priority}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>{description}</p>
    </div>
  </div>
);

// Prediction Module Component (Your existing dashboard)
const PredictionModule = ({ 
  selectedStation, setSelectedStation, selectedDay, setSelectedDay,
  selectedWeather, setSelectedWeather, selectedEvent, setSelectedEvent,
  temperature, setTemperature, selectedTime, setSelectedTime, activeTab, setActiveTab,
  hourlyForecast, stationComparison, weeklyPattern, congestionDist,
  avgPassengers, peakHour, congestionHours, capacity, currentTimeStatus
}) => {
  try {
    // Comprehensive safety checks for all required props
    if (!currentTimeStatus || typeof currentTimeStatus !== 'object') {
      console.error('currentTimeStatus is missing:', currentTimeStatus);
      return <div style={{padding: '20px', textAlign: 'center', color: '#1e293b'}}>Loading status data...</div>;
    }
    
    if (!currentTimeStatus.status || !currentTimeStatus.time || typeof currentTimeStatus.predicted === 'undefined') {
      console.error('currentTimeStatus incomplete:', currentTimeStatus);
      return <div style={{padding: '20px', textAlign: 'center', color: '#1e293b'}}>Loading status data...</div>;
    }
    
    if (!Array.isArray(hourlyForecast) || hourlyForecast.length === 0) {
      console.error('hourlyForecast invalid:', hourlyForecast);
      return <div style={{padding: '20px', textAlign: 'center', color: '#1e293b'}}>Loading forecast data...</div>;
    }
    
    if (!peakHour || typeof peakHour.predicted === 'undefined' || !peakHour.hour) {
      console.error('peakHour invalid:', peakHour);
      return <div style={{padding: '20px', textAlign: 'center', color: '#1e293b'}}>Loading metrics...</div>;
    }
    
    if (typeof avgPassengers === 'undefined' || typeof capacity === 'undefined') {
      console.error('avgPassengers or capacity undefined:', avgPassengers, capacity);
      return <div style={{padding: '20px', textAlign: 'center', color: '#1e293b'}}>Loading metrics...</div>;
    }
  
  return (
  <div>
    {/* Header */}
    <div className="glass-card" style={{
      borderRadius: '24px',
      padding: '40px',
      marginBottom: '24px',
      backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(226,251,232,0.8) 100%), url("https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Namma_Metro_Train.jpg/1200px-Namma_Metro_Train.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      border: '2px solid rgba(16,185,129,0.3)',
      boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '8px' }}>
        <div style={{ padding: '16px', background: 'linear-gradient(135deg, #10B981, #8B5CF6)', borderRadius: '16px', color: '#fff', boxShadow: '0 8px 24px rgba(16,185,129,0.4)' }}>
          <Activity size={48} strokeWidth={2.5} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '42px', fontWeight: '800', letterSpacing: '-1px', color: '#1e293b', textShadow: '0 2px 10px rgba(255,255,255,0.8)' }}>
            Passenger Demand Forecasting System
          </h1>
          <p style={{ margin: '8px 0 0 0', fontSize: '18px', fontWeight: '600', color: '#059669', opacity: 0.9 }}>
            Predictive Analytics & Capacity Planning • Module 1 of 5
          </p>
        </div>
      </div>
    </div>
    
      {/* Controls Panel */}
      <div className="glass-card" style={{
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={20} color="#10B981" />
          Prediction Parameters
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
              <MapPin size={14} style={{ display: 'inline', marginRight: '6px' }} />
              Metro Station
            </label>
            <select 
              value={selectedStation} 
              onChange={(e) => setSelectedStation(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.6)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: '12px',
                color: '#1e293b',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
              }}
            >
              {STATIONS.map(s => <option key={s} value={s} style={{background: '#0f0a1f'}}>{s}</option>)}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', opacity: 0.8 }}>
              <Calendar size={14} style={{ display: 'inline', marginRight: '6px' }} />
              Day of Week
            </label>
            <select 
              value={selectedDay} 
              onChange={(e) => setSelectedDay(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(139, 92, 246, 0.5)',
                borderRadius: '12px',
                color: '#1e293b',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {DAYS.map(d => <option key={d} value={d} style={{background: '#0f0a1f'}}>{d}</option>)}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', opacity: 0.8 }}>
              Weather Condition
            </label>
            <select 
              value={selectedWeather} 
              onChange={(e) => setSelectedWeather(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(139, 92, 246, 0.5)',
                borderRadius: '12px',
                color: '#1e293b',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {WEATHER_CONDITIONS.map(w => <option key={w} value={w} style={{background: '#0f0a1f'}}>{w}</option>)}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', opacity: 0.8 }}>
              Event Type
            </label>
            <select 
              value={selectedEvent} 
              onChange={(e) => setSelectedEvent(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(139, 92, 246, 0.5)',
                borderRadius: '12px',
                color: '#1e293b',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {EVENT_TYPES.map(e => <option key={e} value={e} style={{background: '#0f0a1f'}}>{e}</option>)}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', opacity: 0.8 }}>
              Time of Day
            </label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(parseInt(e.target.value))}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: '8px',
                color: '#1e293b',
                outline: 'none',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {Array.from({length: 17}, (_, i) => i + 6).map(hour => (
                <option key={hour} value={hour} style={{background: '#0f0a1f'}}>
                  {formatTime(hour)}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', opacity: 0.8 }}>
              Temperature: {temperature}°C
            </label>
            <input 
              type="range" 
              min="15" 
              max="40" 
              value={temperature}
              onChange={(e) => setTemperature(parseInt(e.target.value))}
              style={{
                width: '100%',
                height: '8px',
                background: 'linear-gradient(90deg, #3b82f6, #ef4444)',
                borderRadius: '4px',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Status Alerts */}
      {currentTimeStatus && (
        <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {/* Passenger Alert */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          padding: '24px',
          border: `2px solid ${
            currentTimeStatus.status === 'High' ? '#ef4444' :
            currentTimeStatus.status === 'Medium' ? '#f59e0b' :
            '#10b981'
          }`,
          boxShadow: `0 0 24px ${
            currentTimeStatus.status === 'High' ? 'rgba(239, 68, 68, 0.3)' :
            currentTimeStatus.status === 'Medium' ? 'rgba(245, 158, 11, 0.3)' :
            'rgba(16, 185, 129, 0.3)'
          }`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Users size={24} color={
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            } />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Passenger Advisory</h3>
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '4px' }}>
              {selectedStation} Station at {currentTimeStatus.time}
            </div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            }}>
              {currentTimeStatus.status} Congestion
            </div>
          </div>
          
          <div style={{ 
            background: 'rgba(139, 92, 246, 0.1)', 
            borderRadius: '8px', 
            padding: '12px',
            marginBottom: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', opacity: 0.7 }}>Expected Passengers:</span>
              <span style={{ fontSize: '13px', fontWeight: '600' }}>{currentTimeStatus.predicted.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', opacity: 0.7 }}>Station Capacity:</span>
              <span style={{ fontSize: '13px', fontWeight: '600' }}>{currentTimeStatus.capacity.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', opacity: 0.7 }}>Available Capacity:</span>
              <span style={{ fontSize: '13px', fontWeight: '600' }}>{currentTimeStatus.available.toLocaleString()}</span>
            </div>
          </div>
          
          <div style={{ 
            padding: '12px', 
            borderRadius: '8px',
            background: currentTimeStatus.status === 'High' ? 'rgba(239, 68, 68, 0.1)' :
                       currentTimeStatus.status === 'Medium' ? 'rgba(245, 158, 11, 0.1)' :
                       'rgba(16, 185, 129, 0.1)',
            borderLeft: `3px solid ${
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            }`
          }}>
            <div style={{ fontSize: '13px', fontWeight: '500' }}>
              {currentTimeStatus.status === 'High' && '⚠️ High congestion expected. Consider traveling at a different time or use alternate routes through Baiyappanahalli or Yeshwanthpur stations.'}
              {currentTimeStatus.status === 'Medium' && '📊 Moderate crowd expected. Plan for slightly longer waiting times. Keep tokens/cards ready for faster entry.'}
              {currentTimeStatus.status === 'Low' && '✅ Good time to travel. Station has adequate capacity. Expect smooth boarding and comfortable journey.'}
            </div>
          </div>
        </div>
        
        {/* Authority Alert */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          padding: '24px',
          border: `2px solid ${
            currentTimeStatus.status === 'High' ? '#ef4444' :
            currentTimeStatus.status === 'Medium' ? '#f59e0b' :
            '#10b981'
          }`,
          boxShadow: `0 0 24px ${
            currentTimeStatus.status === 'High' ? 'rgba(239, 68, 68, 0.3)' :
            currentTimeStatus.status === 'Medium' ? 'rgba(245, 158, 11, 0.3)' :
            'rgba(16, 185, 129, 0.3)'
          }`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <AlertTriangle size={24} color={
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            } />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Operations Control</h3>
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '4px' }}>
              {selectedStation} Station at {currentTimeStatus.time}
            </div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            }}>
              {currentTimeStatus.congestionLevel}% Load
            </div>
          </div>
          
          <div style={{ 
            background: 'rgba(139, 92, 246, 0.1)', 
            borderRadius: '8px', 
            padding: '12px',
            marginBottom: '12px'
          }}>
            <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px', opacity: 0.9 }}>
              Required Actions:
            </div>
            {currentTimeStatus.status === 'High' && (
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                <li>Deploy additional staff at entry/exit gates</li>
                <li>Increase train frequency if possible</li>
                <li>Activate crowd control measures</li>
                <li>Monitor platform capacity continuously</li>
                <li>Coordinate with adjacent stations</li>
              </ul>
            )}
            {currentTimeStatus.status === 'Medium' && (
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                <li>Position staff for crowd management</li>
                <li>Monitor entry/exit flow patterns</li>
                <li>Prepare for potential capacity issues</li>
                <li>Keep communication channels active</li>
              </ul>
            )}
            {currentTimeStatus.status === 'Low' && (
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                <li>Normal operations - standard staffing</li>
                <li>Routine monitoring of entry/exit gates</li>
                <li>Maintain regular service intervals</li>
              </ul>
            )}
          </div>
          
          <div style={{ 
            padding: '12px', 
            borderRadius: '8px',
            background: currentTimeStatus.status === 'High' ? 'rgba(239, 68, 68, 0.1)' :
                       currentTimeStatus.status === 'Medium' ? 'rgba(245, 158, 11, 0.1)' :
                       'rgba(16, 185, 129, 0.1)',
            borderLeft: `3px solid ${
              currentTimeStatus.status === 'High' ? '#ef4444' :
              currentTimeStatus.status === 'Medium' ? '#f59e0b' :
              '#10b981'
            }`
          }}>
            <div style={{ fontSize: '13px', fontWeight: '500' }}>
              {currentTimeStatus.status === 'High' && '🚨 Critical: Immediate intervention required to manage high passenger volume.'}
              {currentTimeStatus.status === 'Medium' && '⚡ Alert: Enhanced monitoring recommended for this time period.'}
              {currentTimeStatus.status === 'Low' && '✓ Status: Normal operations - No additional resources needed.'}
            </div>
          </div>
        </div>
        </div>
        </>
      )}
      
      {/* Key Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <MetricCard
          icon={<Users size={24} />}
          title="Avg. Hourly Passengers"
          value={avgPassengers.toLocaleString()}
          subtitle="Predicted average"
          color="#6366f1"
        />
        <MetricCard
          icon={<TrendingUp size={24} />}
          title="Peak Hour Load"
          value={peakHour.predicted.toLocaleString()}
          subtitle={`at ${peakHour.hour}`}
          color="#8b5cf6"
        />
        <MetricCard
          icon={<AlertTriangle size={24} />}
          title="Congestion Hours"
          value={congestionHours}
          subtitle="Above 85% capacity"
          color={congestionHours > 3 ? "#ef4444" : "#10b981"}
        />
        <MetricCard
          icon={<CheckCircle size={24} />}
          title="Station Capacity"
          value={capacity.toLocaleString()}
          subtitle="Maximum passengers"
          color="#14b8a6"
        />
      </div>
      
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['forecast', 'comparison', 'weekly', 'numerical'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 24px',
              background: activeTab === tab 
                ? 'linear-gradient(135deg, #8B5CF6, #EC4899)' 
                : 'rgba(255, 255, 255, 0.8)',
              border: activeTab === tab ? 'none' : '1px solid rgba(139, 92, 246, 0.4)',
              borderRadius: '12px',
              color: '#1e293b',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
              boxShadow: activeTab === tab ? '0 4px 16px rgba(139, 92, 246, 0.5)' : 'none'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      
      {/* Main Content */}
      {activeTab === 'forecast' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          <ChartCard title={`24-Hour Passenger Forecast - ${selectedStation} Station`}>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={hourlyForecast}>
                <defs>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.15)" />
                <XAxis 
                  dataKey="hour" 
                  stroke="#c4b5fd"
                  label={{ value: 'Time of Day', position: 'insideBottom', offset: -5, fill: '#c4b5fd' }}
                  tick={{ fill: '#c4b5fd', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#c4b5fd"
                  label={{ value: 'Number of Passengers', angle: -90, position: 'insideLeft', fill: '#c4b5fd' }}
                  tick={{ fill: '#c4b5fd', fontSize: 12 }}
                  tickFormatter={(value) => value.toLocaleString()}
                />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(30, 27, 75, 0.95)', 
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    borderRadius: '8px',
                    color: '#1e293b'
                  }}
                  formatter={(value, name) => {
                    if (name === 'predicted') return [value.toLocaleString() + ' passengers', 'Predicted'];
                    if (name === 'capacity') return [value.toLocaleString() + ' passengers', 'Station Capacity'];
                    return [value, name];
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '10px' }}
                  formatter={(value) => value === 'predicted' ? 'Predicted Passengers' : 'Station Capacity'}
                />
                <Area type="monotone" dataKey="predicted" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorPredicted)" name="predicted" />
                <Line type="monotone" dataKey="capacity" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" name="capacity" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
          
          <ChartCard title="Congestion Distribution">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={congestionDist}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}h`}
                  outerRadius={100}
                  fill="#8B5CF6"
                  dataKey="value"
                >
                  {congestionDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(30, 27, 75, 0.95)', 
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    borderRadius: '8px',
                    color: '#1e293b'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
      
      {activeTab === 'comparison' && (
        <ChartCard title={`Station-wise Comparison - ${selectedDay} Morning Peak (9:00 AM)`}>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={stationComparison} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.15)" />
              <XAxis 
                type="number" 
                stroke="#c4b5fd"
                label={{ value: 'Passengers / Utilization %', position: 'insideBottom', offset: -5, fill: '#c4b5fd' }}
                tick={{ fill: '#c4b5fd', fontSize: 12 }}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <YAxis 
                dataKey="station" 
                type="category" 
                stroke="#c4b5fd" 
                width={120}
                tick={{ fill: '#c4b5fd', fontSize: 11 }}
              />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(30, 27, 75, 0.95)', 
                  border: '1px solid rgba(139, 92, 246, 0.4)',
                  borderRadius: '8px',
                  color: '#1e293b'
                }}
                formatter={(value, name, props) => {
                  if (name === 'predicted') return [value.toLocaleString() + ' passengers', 'Predicted Passengers'];
                  if (name === 'congestionLevel') return [value + '%', 'Capacity Utilization'];
                  return [value, name];
                }}
              />
              <Legend 
                formatter={(value) => {
                  if (value === 'predicted') return 'Predicted Passengers';
                  if (value === 'congestionLevel') return 'Capacity Utilization (%)';
                  return value;
                }}
              />
              <Bar dataKey="predicted" fill="#8B5CF6" radius={[0, 8, 8, 0]} name="predicted" />
              <Bar dataKey="congestionLevel" fill="#EC4899" radius={[0, 8, 8, 0]} name="congestionLevel" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      
      {activeTab === 'weekly' && (
        <ChartCard title={`Weekly Demand Pattern - ${selectedStation} Station (9:00 AM Peak)`}>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={weeklyPattern}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.15)" />
              <XAxis 
                dataKey="day" 
                stroke="#c4b5fd"
                label={{ value: 'Day of Week', position: 'insideBottom', offset: -5, fill: '#c4b5fd' }}
                tick={{ fill: '#c4b5fd', fontSize: 12 }}
              />
              <YAxis 
                stroke="#c4b5fd"
                label={{ value: 'Passenger Count', angle: -90, position: 'insideLeft', fill: '#c4b5fd' }}
                tick={{ fill: '#c4b5fd', fontSize: 12 }}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(30, 27, 75, 0.95)', 
                  border: '1px solid rgba(139, 92, 246, 0.4)',
                  borderRadius: '8px',
                  color: '#1e293b'
                }}
                formatter={(value) => [value.toLocaleString() + ' passengers', 'Predicted']}
              />
              <Bar dataKey="passengers" fill="#EC4899" radius={[8, 8, 0, 0]} name="Predicted Passengers" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      
      {activeTab === 'numerical' && (
        <div>
          <ChartCard title="Detailed Hourly Forecast">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(139, 92, 246, 0.3)', borderBottom: '2px solid rgba(139, 92, 246, 0.6)' }}>
                    <th style={tableHeaderStyle}>Time</th>
                    <th style={tableHeaderStyle}>Predicted Passengers</th>
                    <th style={tableHeaderStyle}>Capacity</th>
                    <th style={tableHeaderStyle}>Utilization %</th>
                    <th style={tableHeaderStyle}>Status</th>
                    <th style={tableHeaderStyle}>Action Required</th>
                  </tr>
                </thead>
                <tbody>
                  {hourlyForecast.map((row, idx) => (
                    <tr key={idx} style={{ 
                      background: idx % 2 === 0 ? 'rgba(76, 29, 149, 0.2)' : 'transparent',
                      borderBottom: '1px solid rgba(139, 92, 246, 0.1)'
                    }}>
                      <td style={tableCellStyle}><Clock size={14} style={{ display: 'inline', marginRight: '6px' }} />{row.hour}</td>
                      <td style={tableCellStyle}><strong>{row.predicted.toLocaleString()}</strong></td>
                      <td style={tableCellStyle}>{row.capacity.toLocaleString()}</td>
                      <td style={tableCellStyle}>
                        <div style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: '6px',
                          background: row.congestionLevel > 85 ? '#ef4444' : row.congestionLevel > 60 ? '#f59e0b' : '#10b981',
                          fontWeight: '600'
                        }}>
                          {row.congestionLevel}%
                        </div>
                      </td>
                      <td style={tableCellStyle}>
                        {row.status === 'High' && <span style={{ color: '#ef4444' }}>🔴 High Congestion</span>}
                        {row.status === 'Medium' && <span style={{ color: '#f59e0b' }}>🟡 Medium Load</span>}
                        {row.status === 'Low' && <span style={{ color: '#10b981' }}>🟢 Normal</span>}
                      </td>
                      <td style={tableCellStyle}>
                        {row.congestionLevel > 85 && '⚠️ Deploy extra staff, increase frequency'}
                        {row.congestionLevel > 60 && row.congestionLevel <= 85 && '📊 Monitor closely'}
                        {row.congestionLevel <= 60 && '✅ Normal operations'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
          
          <div style={{ marginTop: '20px' }}>
            <ChartCard title="Operational Recommendations">
              <div style={{ padding: '12px' }}>
                <h4 style={{ color: '#8B5CF6', marginTop: 0 }}>📋 Summary Analysis</h4>
                <ul style={{ lineHeight: '1.8', fontSize: '15px' }}>
                  <li>Total operating hours: {hourlyForecast.length} hours (6 AM - 11 PM)</li>
                  <li>Expected total passengers: <strong>{hourlyForecast.reduce((sum, d) => sum + d.predicted, 0).toLocaleString()}</strong></li>
                  <li>Peak demand period: <strong>{peakHour.hour}</strong> with {peakHour.predicted.toLocaleString()} passengers</li>
                  <li>Hours above 85% capacity: <strong>{congestionHours} hours</strong></li>
                  <li>Average capacity utilization: <strong>{Math.round(hourlyForecast.reduce((sum, d) => sum + d.congestionLevel, 0) / hourlyForecast.length)}%</strong></li>
                </ul>
                
                <h4 style={{ color: '#EC4899', marginTop: '24px' }}>🎯 Recommended Actions</h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  {congestionHours > 3 && (
                    <ActionCard 
                      icon="🚆"
                      title="Increase Train Frequency"
                      description={`Deploy additional trains during ${congestionHours} high-congestion hours`}
                      priority="High"
                    />
                  )}
                  {congestionHours > 0 && (
                    <ActionCard 
                      icon="👥"
                      title="Staff Deployment"
                      description="Position crowd management staff at entry/exit points during peak hours"
                      priority="Medium"
                    />
                  )}
                  <ActionCard 
                    icon="💳"
                    title="Dynamic Pricing"
                    description="Consider surge pricing during peak hours to manage demand"
                    priority="Low"
                  />
                  <ActionCard 
                    icon="📱"
                    title="Passenger Alerts"
                    description="Send real-time congestion alerts via mobile app"
                    priority="Medium"
                  />
                </div>
              </div>
            </ChartCard>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div style={{ 
        marginTop: '32px', 
        padding: '20px', 
        textAlign: 'center', 
        opacity: 0.6,
        fontSize: '13px'
      }}>
        <p style={{ margin: 0 }}>
          BMRCL Predictive Analytics System | 248,200+ Data Points | Model Accuracy: 97.15% | 🇮🇳 Namma Metro Bangalore
        </p>
      </div>
    </div>
  );
  } catch (error) {
    console.error('PredictionModule render error:', error);
    return (
      <div style={{
        padding: '40px',
        textAlign: 'center',
        color: '#1e293b',
        background: 'rgba(239, 68, 68, 0.1)',
        borderRadius: '16px',
        border: '2px solid #ef4444'
      }}>
        <h2 style={{ marginBottom: '16px' }}>⚠️ Error Loading Dashboard</h2>
        <p>There was an error loading the prediction module. Please refresh the page.</p>
        <p style={{ fontSize: '12px', opacity: 0.7, marginTop: '8px' }}>Error: {error.message}</p>
      </div>
    );
  }
};

const tableHeaderStyle = {
  padding: '16px',
  textAlign: 'left',
  fontSize: '13px',
  fontWeight: '600',
  color: '#334155'
};

const tableCellStyle = {
  padding: '14px 16px',
  fontSize: '14px'
};


// --- DYNAMIC FARE MODULE ---
const METRO_LINES = {
  Green: [
    'Nagasandra', 'Dasarahalli', 'Jalahalli', 'Peenya Industry', 'Peenya', 'Goraguntepalya',
    'Yeshwanthpur', 'Sandal Soap Factory', 'Mahalakshmi', 'Rajajinagar', 'Mahakavi Kuvempu Road',
    'Srirampura', 'Mantri Square Sampige Road', 'Majestic', 'Chickpete',
    'Krishna Rajendra Market', 'National College', 'Lalbagh', 'South End Circle',
    'Jayanagar', 'Rashtreeya Vidyalaya Road', 'Banashankari', 'Jaya Prakash Nagar',
    'Yelachenahalli', 'Konanakunte Cross', 'Doddakallasandra', 'Vajarahalli',
    'Thalaghattapura', 'Silk Institute'
  ],
  Purple: [
    'Whitefield', 'Hopefarm Channasandra', 'Kadugodi', 'Pattandur Agrahara',
    'Sri Sathya Sai Hospital', 'Nallurhalli', 'Kundanahalli', 'Seetharampalya',
    'Hoodi', 'Garudacharapalya', 'Singayyanapalya', 'Krishnarajapura', 'Mahadevapura',
    'Benniganahalli', 'Baiyappanahalli', 'Swami Vivekananda Road', 'Indiranagar',
    'Halasuru', 'Trinity', 'MG Road', 'Cubbon Park', 'Vidhana Soudha',
    'Sir M Visveswaraya Station', 'Majestic', 'City Railway Station',
    'Magadi Road', 'Hosahalli', 'Vijayanagar', 'Attiguppe', 'Deepanjali Nagar',
    'Mysore Road', 'Nayandahalli', 'Rajarajeshwari Nagar', 'Jnanabharathi',
    'Pattanagere', 'Kengeri Bus Terminal', 'Kengeri', 'Challaghatta'
  ],
  Yellow: [
    'Rashtreeya Vidyalaya Road', 'Ragigudda', 'Jayadeva Hospital', 'BTM Layout',
    'Central Silk Board', 'Bommanahalli', 'Hongasandra', 'Kudlu Gate', 'Singasandra',
    'Hosa Road', 'Beratena Agrahara', 'Electronic City', 'Infosys Foundation',
    'Huskur Road', 'Biocon - Hebbagodi', 'Bommasandra'
  ]
};

const ALL_STATIONS = [
  ...METRO_LINES.Green.map(s => ({ name: s, line: 'Green' })),
  ...METRO_LINES.Purple.map(s => ({ name: s, line: 'Purple' })),
  ...METRO_LINES.Yellow.map(s => ({ name: s, line: 'Yellow' }))
].filter((v, i, a) => a.findIndex(t => (t.name === v.name)) === i); // Remove duplicates like Majestic

// Custom Searchable Dropdown Component
const SearchableStationDropdown = ({ value, onChange, placeholder = "Search stations..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredStations = ALL_STATIONS.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => a.name.localeCompare(b.name));
  
  const getLineColor = (lineName) => {
    if (lineName === 'Green') return '#10B981';
    if (lineName === 'Purple') return '#8B5CF6';
    if (lineName === 'Yellow') return '#EAB308';
    return '#64748b';
  };
  
  const selectedOption = ALL_STATIONS.find(s => s.name === value);
  
  return (
    <div style={{ position: 'relative' }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid rgba(139,92,246,0.3)',
          background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s',
          boxShadow: isOpen ? '0 4px 12px rgba(139,92,246,0.2)' : 'none'
        }}
      >
        {selectedOption && (
          <span style={{
            display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%',
            background: getLineColor(selectedOption.line), boxShadow: `0 0 8px ${getLineColor(selectedOption.line)}`
          }}></span>
        )}
        <span style={{ flex: 1 }}>
          {selectedOption ? `${selectedOption.name} (${selectedOption.line})` : placeholder}
        </span>
        <span style={{ fontSize: '20px', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
          ▼
        </span>
      </div>
      
      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', zIndex: 1000,
          background: 'rgba(255,255,255,0.95)', border: '2px solid rgba(139,92,246,0.3)',
          borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', maxHeight: '400px', overflowY: 'auto'
        }}>
          <div style={{ padding: '12px', borderBottom: '1px solid rgba(139,92,246,0.2)', position: 'sticky', top: 0, background: 'rgba(255,255,255,0.95)' }}>
            <input
              type="text"
              placeholder="Search stations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(139,92,246,0.2)',
                background: 'rgba(248,250,252,0.8)', color: '#1e293b', fontSize: '14px', outline: 'none'
              }}
            />
          </div>
          
          <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
            {filteredStations.length > 0 ? (
              filteredStations.map((station, idx) => (
                <div
                  key={`${station.name}-${idx}`}
                  onClick={() => {
                    onChange(station.name);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  style={{
                    padding: '14px 16px', borderBottom: '1px solid rgba(139,92,246,0.1)',
                    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '10px',
                    background: value === station.name ? 'rgba(139,92,246,0.15)' : 'transparent',
                    borderLeft: value === station.name ? '4px solid #8B5CF6' : '4px solid transparent'
                  }}
                  onMouseOver={(e) => {
                    if (value !== station.name) {
                      e.currentTarget.style.background = 'rgba(139,92,246,0.08)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (value !== station.name) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <span style={{
                    display: 'inline-block', width: '14px', height: '14px', borderRadius: '50%',
                    background: getLineColor(station.line), boxShadow: `0 0 10px ${getLineColor(station.line)}`,
                    flexShrink: 0
                  }}></span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '15px', fontWeight: '500', color: '#1e293b' }}>
                      {station.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      {station.line} Line
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                No stations found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const DynamicFareModule = ({ currentTimeStatus, hourlyForecast }) => {
  const [startStation, setStartStation] = useState('Indiranagar');
  const [endStation, setEndStation] = useState('Majestic');
  const [ticketCount, setTicketCount] = useState(1);
  const [selectedTime, setSelectedTime] = useState(9); // Default 9 AM

  // Calculate Base Fare based on a mock distance metric
  const calculateDistance = (start, end) => {
    // Mock distance: simply hash the names to get a stable fake distance
    // In reality, it would be graph shortest path.
    const startIdx = ALL_STATIONS.findIndex(s => s.name === start) || 0;
    const endIdx = ALL_STATIONS.findIndex(s => s.name === end) || 0;
    
    // To handle cross line better, we just give a base minimal distance 
    // + difference in array + some random stable noise
    const hash = (start.length + end.length + Math.abs(startIdx - endIdx)) % 15;
    return Math.max(3, Math.abs(startIdx - endIdx) % 15 + hash);
  };

  const distance = calculateDistance(startStation, endStation);
  // Base fare: 10 fixed + Rs. 2.5 per distance unit, max Rs. 60
  const baseRate = Math.min(60, Math.max(10, 10 + Math.floor(distance * 2.5)));

  // Current Congestion level based on selected time
  // Using predictPassengers mock logic for a general view, or we can just use the selectedTime
  const capacity = STATION_CAPACITY[startStation] || 1500;
  
  // Calculate demand factor
  let demandMultiplier = 1.0;
  let congestionLevel = 'Moderate';
  let message = "Standard fares apply.";
  
  if (selectedTime >= 8 && selectedTime <= 10) {
    demandMultiplier = 1.25; // 25% surge
    congestionLevel = 'High';
    message = "Peak Hour Surge Pricing Active (+25%)";
  } else if (selectedTime >= 17 && selectedTime <= 20) {
    demandMultiplier = 1.25; // 25% surge
    congestionLevel = 'High';
    message = "Peak Hour Surge Pricing Active (+25%)";
  } else if (selectedTime >= 12 && selectedTime <= 15) {
    demandMultiplier = 0.85; // 15% discount
    congestionLevel = 'Low';
    message = "Off-Peak Discount Applied (-15%)";
  } else if (selectedTime < 7 || selectedTime > 21) {
    demandMultiplier = 0.80; // 20% discount
    congestionLevel = 'Low';
    message = "Night/Early Morning Discount Applied (-20%)";
  }

  const finalRate = Math.round(baseRate * demandMultiplier);
  const totalAmount = finalRate * ticketCount;
  
  const getLineColor = (lineName) => {
    if (lineName === 'Green') return '#10B981';
    if (lineName === 'Purple') return '#8B5CF6';
    if (lineName === 'Yellow') return '#EAB308';
    return '#64748b';
  };

  return (
    <div>
      {/* Header */}
      <div className="glass-card" style={{
        borderRadius: '24px', padding: '40px', marginBottom: '24px',
        backgroundImage: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(16,185,129,0.15) 100%)',
        border: '2px solid rgba(139,92,246,0.3)', boxShadow: '0 20px 40px rgba(139,92,246,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '8px' }}>
          <div style={{ padding: '16px', background: 'linear-gradient(135deg, #8B5CF6, #10B981)', borderRadius: '16px', color: '#fff', boxShadow: '0 12px 32px rgba(139,92,246,0.4)' }}>
            <DollarSign size={48} strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '42px', fontWeight: '800', letterSpacing: '-1px', color: '#0f172a', background: 'linear-gradient(135deg, #8B5CF6, #10B981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Dynamic Fare Check
            </h1>
            <p style={{ margin: '8px 0 0 0', fontSize: '16px', fontWeight: '600', color: '#475569', opacity: 0.9 }}>
              Real-time pricing based on demand & network congestion
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        {/* Left Side: Journey Selection */}
        <div className="glass-card" style={{ borderRadius: '20px', padding: '32px', border: '2px solid rgba(139,92,246,0.2)' }}>
          <h3 style={{ marginTop: 0, fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a', fontWeight: '700' }}>
            <Route size={24} color="#8B5CF6"/> Journey Details
          </h3>
          <p style={{ margin: '4px 0 24px 0', fontSize: '14px', color: '#64748b' }}>
            Select your travel route and preferences
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '14px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                📍 Origin Station
              </label>
              <SearchableStationDropdown 
                value={startStation} 
                onChange={setStartStation}
                placeholder="Search origin station..."
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', margin: '-10px 0' }}>
               <div style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', padding: '12px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.5)', zIndex: 2, boxShadow: '0 8px 16px rgba(139,92,246,0.3)' }}>
                  <Route size={22} color="#ffffff" />
               </div>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '14px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                🎯 Destination Station
              </label>
              <SearchableStationDropdown 
                value={endStation} 
                onChange={setEndStation}
                placeholder="Search destination station..."
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '14px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🕐 Departure Time
                </label>
                <select 
                  value={selectedTime} 
                  onChange={(e) => setSelectedTime(parseInt(e.target.value))}
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid rgba(139,92,246,0.3)',
                    background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >
                  {Array.from({length: 17}, (_, i) => i + 6).map(hour => {
                    const period = hour >= 12 ? 'PM' : 'AM';
                    const display = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
                    return <option key={hour} value={hour}>{display}:00 {period}</option>
                  })}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '14px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🎟️ No. of Tickets
                </label>
                <input 
                  type="number" min="1" max="10" 
                  value={ticketCount} 
                  onChange={(e) => setTicketCount(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid rgba(139,92,246,0.3)',
                    background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Fare Summary & Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Congestion Status Area */}
          <div className="glass-card" style={{ 
            borderRadius: '20px', padding: '28px', border: '2px solid rgba(139,92,246,0.2)',
            borderLeft: congestionLevel === 'High' ? '4px solid #ef4444' : congestionLevel === 'Moderate' ? '4px solid #f59e0b' : '4px solid #10b981',
            background: congestionLevel === 'High' ? 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, rgba(239,68,68,0.05) 100%)' : 
                       congestionLevel === 'Moderate' ? 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(245,158,11,0.05) 100%)' :
                       'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.05) 100%)'
          }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{
                  padding: '10px', borderRadius: '50%',
                  background: congestionLevel === 'High' ? '#fee2e2' : congestionLevel === 'Moderate' ? '#fef3c7' : '#dcfce7'
                }}>
                  <Activity size={24} color={ congestionLevel === 'High' ? '#ef4444' : congestionLevel === 'Moderate' ? '#f59e0b' : '#10b981' } />
                </div>
                <h3 style={{ margin: 0, fontSize: '20px', color: '#0f172a', fontWeight: '700' }}>Network Status</h3>
             </div>
             <div style={{
               display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '12px',
               background: congestionLevel === 'High' ? 'rgba(239,68,68,0.2)' : 
                          congestionLevel === 'Moderate' ? 'rgba(245,158,11,0.2)' :
                          'rgba(16,185,129,0.2)',
               padding: '8px 16px', borderRadius: '20px'
             }}>
               <span style={{
                 display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%',
                 background: congestionLevel === 'High' ? '#ef4444' : congestionLevel === 'Moderate' ? '#f59e0b' : '#10b981',
                 animation: 'pulse 2s infinite'
               }}></span>
               <span style={{
                 fontSize: '14px', fontWeight: '700',
                 color: congestionLevel === 'High' ? '#991b1b' : congestionLevel === 'Moderate' ? '#92400e' : '#166534'
               }}>
                 {congestionLevel}
               </span>
             </div>
             <p style={{ margin: '12px 0 0 0', fontSize: '15px', color: '#475569', fontWeight: '500' }}>
               {message}
             </p>
          </div>

          {/* Payment Summary */}
          <div className="glass-card" style={{ borderRadius: '20px', padding: '32px', flex: 1, border: '2px solid rgba(139,92,246,0.2)' }}>
             <h3 style={{ marginTop: 0, fontSize: '22px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '700' }}>
               <DollarSign size={24} color="#10B981" /> Fare Breakdown
             </h3>
             
             <div style={{ 
               background: 'linear-gradient(135deg, rgba(248,250,252,0.8) 0%, rgba(248,250,252,0.4) 100%)',
               borderRadius: '16px', padding: '24px',
               marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '18px' 
             }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px', fontWeight: '500' }}>Base Fare (per ticket)</span>
                   <span style={{ fontWeight: '700', fontSize: '16px', color: '#1e293b' }}>₹ {baseRate.toFixed(2)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px', fontWeight: '500' }}>Dynamic Adjustment</span>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                     <span style={{
                       display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
                       background: demandMultiplier > 1 ? '#ef4444' : demandMultiplier < 1 ? '#10b981' : '#f59e0b'
                     }}></span>
                     <span style={{ 
                       fontWeight: '700', fontSize: '16px', 
                       color: demandMultiplier > 1 ? '#ef4444' : demandMultiplier < 1 ? '#10b981' : '#475569'
                     }}>
                       {demandMultiplier > 1 ? '+' : demandMultiplier < 1 ? '-' : ''} ₹ {Math.abs(baseRate - finalRate).toFixed(2)}
                     </span>
                   </div>
                </div>
                
                <hr style={{ border: 'none', borderTop: '2px dashed rgba(139,92,246,0.2)', margin: '8px 0' }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px', fontWeight: '600' }}>Effective Rate × {ticketCount}</span>
                   <span style={{ fontWeight: '700', fontSize: '16px', color: '#1e293b' }}>₹ {finalRate.toFixed(2)}</span>
                </div>
                
                <div style={{ 
                   display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                   marginTop: '12px', paddingTop: '20px', borderTop: '2px solid rgba(139,92,246,0.3)',
                   background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(16,185,129,0.08) 100%)',
                   padding: '20px', borderRadius: '12px', marginLeft: '-24px', marginRight: '-24px', marginBottom: '-24px'
                }}>
                   <span style={{ color: '#0f172a', fontSize: '18px', fontWeight: '700' }}>Total Amount</span>
                   <span style={{ fontWeight: '800', fontSize: '32px', background: 'linear-gradient(135deg, #8B5CF6, #10B981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                     ₹ {totalAmount.toFixed(2)}
                   </span>
                </div>
             </div>
             
             <button style={{
               width: '100%', padding: '18px', background: 'linear-gradient(135deg, #8B5CF6, #10B981)',
               color: 'white', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: '700',
               marginTop: '24px', cursor: 'pointer', boxShadow: '0 12px 24px rgba(139,92,246,0.4)', 
               transition: 'all 0.2s', textTransform: 'uppercase', letterSpacing: '1px'
             }}
             onMouseOver={(e) => {
               e.currentTarget.style.transform = 'translateY(-2px)';
               e.currentTarget.style.boxShadow = '0 16px 32px rgba(139,92,246,0.5)';
             }}
             onMouseOut={(e) => {
               e.currentTarget.style.transform = 'translateY(0)';
               e.currentTarget.style.boxShadow = '0 12px 24px rgba(139,92,246,0.4)';
             }}>
               🎟️ Proceed to Payment
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetroDashboard;

// ============================================
// SMART ALERTS & NOTIFICATIONS MODULE
// ============================================
const SmartAlertsModule = () => {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alertPreferences, setAlertPreferences] = useState({
    congestion: true,
    delays: true,
    disruptions: true,
    peak: true,
    recommendations: true
  });

  const alerts = [
    {
      id: 1,
      type: 'congestion',
      severity: 'high',
      station: 'Majestic',
      message: 'Station at 95% capacity',
      time: '5 mins ago',
      action: 'Use Vidhana Soudha as alternative',
      icon: '⚠️'
    },
    {
      id: 2,
      type: 'delays',
      severity: 'medium',
      station: 'Indiranagar',
      message: '8 min delay on Purple Line',
      time: '12 mins ago',
      action: 'Adjust travel time accordingly',
      icon: '⏱️'
    },
    {
      id: 3,
      type: 'peak',
      severity: 'medium',
      station: 'MG Road',
      message: 'Peak hour starts in 30 mins',
      time: '15 mins ago',
      action: 'Plan to leave earlier',
      icon: '👥'
    },
    {
      id: 4,
      type: 'disruptions',
      severity: 'low',
      station: 'Green Line',
      message: 'Scheduled maintenance 10 PM - 12 AM',
      time: '20 mins ago',
      action: 'Use alternative routes after 10 PM',
      icon: '🔧'
    },
    {
      id: 5,
      type: 'recommendations',
      severity: 'low',
      station: 'Your Route',
      message: 'Recommended: Travel by 8:30 AM',
      time: '30 mins ago',
      action: 'Fare will be 15% cheaper',
      icon: '💡'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card" style={{
        borderRadius: '24px', padding: '40px', marginBottom: '24px',
        backgroundImage: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(236,72,153,0.15) 100%)',
        border: '2px solid rgba(239,68,68,0.3)', boxShadow: '0 20px 40px rgba(239,68,68,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '8px' }}>
          <div style={{ padding: '16px', background: 'linear-gradient(135deg, #EF4444, #EC4899)', borderRadius: '16px', color: '#fff', boxShadow: '0 12px 32px rgba(239,68,68,0.4)' }}>
            <AlertTriangle size={48} strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '42px', fontWeight: '800', letterSpacing: '-1px', color: '#0f172a', background: 'linear-gradient(135deg, #EF4444, #EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Smart Alerts
            </h1>
            <p style={{ margin: '8px 0 0 0', fontSize: '16px', fontWeight: '600', color: '#475569', opacity: 0.9 }}>
              Real-time notifications & personalized recommendations
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        {/* Alerts Feed */}
        <div>
          <h3 style={{ marginTop: 0, fontSize: '22px', fontWeight: '700', color: '#0f172a', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={24} color="#EF4444" /> Active Alerts ({alerts.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
            {alerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  border: selectedAlert?.id === alert.id ? '2px solid #EF4444' : '1px solid rgba(239,68,68,0.2)',
                  borderRadius: '16px',
                  padding: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  borderLeft: `4px solid ${alert.severity === 'high' ? '#EF4444' : alert.severity === 'medium' ? '#F59E0B' : '#10B981'}`,
                  boxShadow: selectedAlert?.id === alert.id ? '0 8px 24px rgba(239,68,68,0.15)' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <span style={{ fontSize: '24px', lineHeight: '1' }}>{alert.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>
                          {alert.station}
                        </h4>
                        <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                          {alert.message}
                        </p>
                      </div>
                      <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                        {alert.time}
                      </span>
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px',
                      background: 'rgba(239,68,68,0.1)', color: '#991b1b', padding: '4px 12px',
                      borderRadius: '8px', fontWeight: '600'
                    }}>
                      ✓ {alert.action}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preferences & Selected Alert */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Preferences Card */}
          <div className="glass-card" style={{ borderRadius: '16px', padding: '24px', border: '2px solid rgba(239,68,68,0.2)' }}>
            <h3 style={{ marginTop: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>
              Alert Preferences
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(alertPreferences).map(([key, value]) => (
                <div key={key} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px', borderRadius: '10px', background: 'rgba(248,250,252,0.6)',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={() => setAlertPreferences({...alertPreferences, [key]: !value})}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label style={{ flex: 1, cursor: 'pointer', fontWeight: '500', fontSize: '14px', color: '#334155', textTransform: 'capitalize' }}>
                    {key === 'congestion' && '🚇 Congestion Warnings'}
                    {key === 'delays' && '⏱️ Train Delays'}
                    {key === 'disruptions' && '🔧 Service Disruptions'}
                    {key === 'peak' && '👥 Peak Hour Alerts'}
                    {key === 'recommendations' && '💡 Smart Recommendations'}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Alert Details */}
          {selectedAlert && (
            <div className="glass-card" style={{ borderRadius: '16px', padding: '24px', border: '2px solid rgba(239,68,68,0.3)', background: 'linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(236,72,153,0.08) 100%)' }}>
              <h3 style={{ marginTop: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '12px' }}>
                Alert Details
              </h3>
              <div style={{ fontSize: '13px', lineHeight: '1.8', color: '#334155' }}>
                <p><strong>Type:</strong> {selectedAlert.type}</p>
                <p><strong>Severity:</strong> <span style={{
                  padding: '2px 8px', borderRadius: '4px',
                  background: selectedAlert.severity === 'high' ? '#FEE2E2' : selectedAlert.severity === 'medium' ? '#FEF3C7' : '#DCFCE7',
                  color: selectedAlert.severity === 'high' ? '#991B1B' : selectedAlert.severity === 'medium' ? '#92400E' : '#166534'
                }}>
                  {selectedAlert.severity.toUpperCase()}
                </span></p>
                <p><strong>Recommended Action:</strong> {selectedAlert.action}</p>
              </div>
              <button style={{
                width: '100%', marginTop: '16px', padding: '12px', background: 'linear-gradient(135deg, #EF4444, #EC4899)',
                color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer'
              }}>
                Dismiss Alert
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
