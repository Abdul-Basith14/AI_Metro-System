import os
import re

path = r"c:\01.Myuse\AI_Metro_Ticket\frontend\src\App.jsx"
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# 1. Update menuItems
text = text.replace(
    "{ id: 'monitoring', icon: <Eye size={20} />, title: 'Live Operations Monitor', color: '#EC4899' },",
    "{ id: 'fare', icon: <DollarSign size={20} />, title: 'Dynamic Fare Options', color: '#F59E0B' }," # changed color to something distinct or reuse
)
text = text.replace(
    "{ id: 'revenue', icon: <DollarSign size={20} />, title: 'Financial Analytics', color: '#10B981' },",
    "{ id: 'monitoring', icon: <Eye size={20} />, title: 'Live Operations Monitor', color: '#10B981' },"
) # Swap to avoid duplicate DollarSign (Prediction, Fare, Monitoring, Route, Crowd)

# 2. Add routing logic
route_replacement = """        {activeModule === 'fare' && <DynamicFareModule 
          currentTimeStatus={currentTimeStatus}
          hourlyForecast={hourlyForecast}
        />}
        
        {activeModule === 'monitoring' && <ComingSoonModule 
          title="Operations Monitoring System"
          description="Track passenger flow, monitor station occupancy levels, and receive alerts for capacity management."
          icon={<Eye size={60} />}
          color="#10B981"
        />}"""

text = re.sub(r"\{\s*activeModule === 'monitoring'\s*&&\s*<ComingSoonModule[^>]+/>\s*\}", route_replacement, text)

# Remove old revenue mapping 
text = re.sub(r"\{\s*activeModule === 'revenue'\s*&&\s*<ComingSoonModule[^>]+/>\s*\}", "", text)


# 3. Define DynamicFareModule at the end of the file, just before export default
dynamic_fare_module = """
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
        backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(226,251,232,0.8) 100%), url("https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Vidhana_Soudha_illuminated.jpg/1200px-Vidhana_Soudha_illuminated.jpg")',
        backgroundSize: 'cover', backgroundPosition: 'center', border: '2px solid rgba(245,158,11,0.3)', boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '8px' }}>
          <div style={{ padding: '16px', background: 'linear-gradient(135deg, #F59E0B, #EC4899)', borderRadius: '16px', color: '#fff', boxShadow: '0 8px 24px rgba(245,158,11,0.4)' }}>
            <DollarSign size={48} strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '42px', fontWeight: '800', letterSpacing: '-1px', color: '#1e293b' }}>
              Dynamic Fare Generation
            </h1>
            <p style={{ margin: '8px 0 0 0', fontSize: '18px', fontWeight: '600', color: '#b45309', opacity: 0.9 }}>
              AI-driven Pricing taking crowd/congestion into account
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        {/* Left Side: Journey Selection */}
        <div className="glass-card" style={{ borderRadius: '20px', padding: '32px' }}>
          <h3 style={{ marginTop: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b' }}>
            <Route size={20} color="#8B5CF6"/> Plan Journey
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px', color: '#475569' }}>
                Origin Station
              </label>
              <select 
                value={startStation} 
                onChange={(e) => setStartStation(e.target.value)}
                style={{
                  width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid rgba(139,92,246,0.3)',
                  background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none'
                }}
              >
                {ALL_STATIONS.map((s, i) => (
                   <option key={`start-${i}`} value={s.name}>
                     {s.name} ({s.line} Line)
                   </option>
                ))}
              </select>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center', margin: '-10px 0' }}>
               <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '50%', border: '1px solid #e2e8f0', zIndex: 2 }}>
                  <Route size={20} color="#94a3b8" />
               </div>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px', color: '#475569' }}>
                Destination Station
              </label>
              <select 
                value={endStation} 
                onChange={(e) => setEndStation(e.target.value)}
                style={{
                  width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid rgba(139,92,246,0.3)',
                  background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none'
                }}
              >
                {ALL_STATIONS.map((s, i) => (
                   <option key={`end-${i}`} value={s.name}>
                     {s.name} ({s.line} Line)
                   </option>
                ))}
              </select>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px', color: '#475569' }}>
                  Departure Time
                </label>
                <select 
                  value={selectedTime} 
                  onChange={(e) => setSelectedTime(parseInt(e.target.value))}
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid rgba(139,92,246,0.3)',
                    background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none'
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
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px', color: '#475569' }}>
                  No. of Tickets
                </label>
                <input 
                  type="number" min="1" max="10" 
                  value={ticketCount} 
                  onChange={(e) => setTicketCount(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid rgba(139,92,246,0.3)',
                    background: 'rgba(255,255,255,0.7)', color: '#1e293b', fontSize: '15px', fontWeight: '500', outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Fare Summary & Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Congestion Status Area */}
          <div className="glass-card" style={{ borderRadius: '20px', padding: '24px', 
            borderLeft: congestionLevel === 'High' ? '4px solid #ef4444' : congestionLevel === 'Moderate' ? '4px solid #f59e0b' : '4px solid #10b981'
          }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <Activity size={24} color={ congestionLevel === 'High' ? '#ef4444' : congestionLevel === 'Moderate' ? '#f59e0b' : '#10b981' } />
                <h3 style={{ margin: 0, fontSize: '18px', color: '#1e293b' }}>Network Congestion</h3>
             </div>
             <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', 
               color: congestionLevel === 'High' ? '#ef4444' : congestionLevel === 'Moderate' ? '#f59e0b' : '#10b981' 
             }}>
               {congestionLevel}
             </p>
             <p style={{ marginTop: '8px', marginBottom: 0, fontSize: '14px', color: '#475569' }}>
               {message}
             </p>
          </div>

          {/* Payment Summary */}
          <div className="glass-card" style={{ borderRadius: '20px', padding: '32px', flex: 1 }}>
             <h3 style={{ marginTop: 0, fontSize: '20px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
               <DollarSign size={20} color="#10B981" /> Payment Summary
             </h3>
             
             <div style={{ 
               background: 'rgba(248,250,252,0.6)', borderRadius: '12px', padding: '20px',
               marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' 
             }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px' }}>Base Fare (per ticket)</span>
                   <span style={{ fontWeight: '600', fontSize: '15px', color: '#1e293b' }}>₹ {baseRate.toFixed(2)}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px' }}>Dynamic Adjustment</span>
                   <span style={{ 
                     fontWeight: '600', fontSize: '15px', 
                     color: demandMultiplier > 1 ? '#ef4444' : demandMultiplier < 1 ? '#10b981' : '#475569'
                   }}>
                     {demandMultiplier > 1 ? '+' : demandMultiplier < 1 ? '-' : ''} ₹ {Math.abs(baseRate - finalRate).toFixed(2)}
                   </span>
                </div>
                
                <hr style={{ border: 'none', borderTop: '1px dashed #cbd5e1', margin: '4px 0' }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: '#475569', fontSize: '15px', fontWeight: '500' }}>Effective Rate (x{ticketCount})</span>
                   <span style={{ fontWeight: '600', fontSize: '15px', color: '#1e293b' }}>₹ {finalRate.toFixed(2)}</span>
                </div>
                
                <div style={{ 
                   display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                   marginTop: '8px', paddingTop: '16px', borderTop: '2px solid rgba(139,92,246,0.3)' 
                }}>
                   <span style={{ color: '#1e293b', fontSize: '18px', fontWeight: '700' }}>Total Amount</span>
                   <span style={{ fontWeight: '800', fontSize: '28px', color: '#8B5CF6' }}>₹ {totalAmount.toFixed(2)}</span>
                </div>
             </div>
             
             <button style={{
               width: '100%', padding: '16px', background: 'linear-gradient(135deg, #10B981, #059669)',
               color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700',
               marginTop: '24px', cursor: 'pointer', boxShadow: '0 8px 16px rgba(16,185,129,0.3)', transition: 'transform 0.2s'
             }}>
               Proceed to Payment
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
"""

text = text.replace("export default MetroDashboard;", dynamic_fare_module + "\nexport default MetroDashboard;")

with open(path, "w", encoding="utf-8") as f:
    f.write(text)
print("Updated successfully")
