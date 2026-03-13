# BMRCL Passenger Demand Prediction - Frontend

React dashboard for visualizing passenger demand predictions.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── App.jsx           # Main dashboard component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html            # HTML template
├── package.json          # Dependencies
├── vite.config.js        # Vite configuration
└── README.md            # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

**Note**: Make sure the backend API is running at `http://localhost:5000`

### 3. Build for Production

```bash
npm run build
```

Production files will be in the `dist/` folder.

## 🎨 Features

### **4 Interactive Tabs**

1. **Forecast** - 24-hour passenger forecast with charts
2. **Comparison** - Multi-station comparison
3. **Weekly** - Weekly demand patterns
4. **Numerical** - Detailed tables and recommendations

### **Visualizations**

#### Numerical
- ✅ 4 Metric Cards (Avg passengers, Peak load, Congestion hours, Capacity)
- ✅ Detailed forecast table (Time, Passengers, Capacity, Status, Actions)
- ✅ Summary statistics
- ✅ Operational recommendations

#### Graphical
- ✅ Area Chart - 24-hour forecast
- ✅ Pie Chart - Congestion distribution
- ✅ Horizontal Bar Chart - Station comparison
- ✅ Vertical Bar Chart - Weekly patterns

### **Interactive Controls**

- Station selector (40 stations)
- Day of week selector
- Weather condition selector
- Event type selector
- Temperature slider (15-40°C)

## 🔧 Configuration

### API Endpoint

The frontend is configured to proxy API requests to `http://localhost:5000`.

To change the backend URL, edit `vite.config.js`:

```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://your-backend-url:5000',
        changeOrigin: true,
      }
    }
  }
})
```

## 📦 Dependencies

### Core
- **React 18** - UI library
- **Vite** - Build tool

### Visualization
- **Recharts** - Charts library
- **Lucide React** - Icons

### HTTP
- **Axios** - API requests (optional, can use fetch)

## 🎯 Usage

### Basic Usage

1. Start the backend API server (see backend/README.md)
2. Start the frontend dev server
3. Open browser at `http://localhost:3000`
4. Select parameters (station, day, weather, etc.)
5. View predictions and visualizations

### Standalone Mode

The dashboard can also run in standalone mode using client-side predictions (no backend required). The current implementation includes a simplified prediction model for demo purposes.

## 🚀 Deployment

### Static Hosting (Netlify, Vercel, etc.)

```bash
# Build
npm run build

# Deploy dist/ folder to your hosting provider
```

### Environment Variables

Create `.env` file:

```
VITE_API_URL=http://your-backend-url:5000
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📊 Performance

- Fast initial load (<2s)
- Smooth animations (60fps)
- Efficient re-renders
- Responsive design (mobile, tablet, desktop)

## 🎨 Customization

### Colors

The dashboard uses a dark theme with glassmorphism effects. To customize colors, edit the inline styles in `App.jsx`:

```javascript
// Primary gradient
background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'

// Background
background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)'
```

### Charts

All charts use Recharts. To customize:

```javascript
// Example: Change area chart color
<Area 
  type="monotone" 
  dataKey="predicted" 
  stroke="#your-color" 
  fill="url(#your-gradient)" 
/>
```

## 🔍 Troubleshooting

### Port Already in Use

```bash
# Use a different port
npm run dev -- --port 3001
```

### API Connection Issues

1. Check backend is running at `http://localhost:5000`
2. Verify CORS is enabled in backend
3. Check browser console for errors

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📝 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🤝 Contributing

1. Create a new branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📄 License

Built for BMRCL Metro Operations

## 🔗 Links

- Backend API: `http://localhost:5000`
- Frontend: `http://localhost:3000`
- Documentation: See main README.md
