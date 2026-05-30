# CivicEye AI - Smart City Intelligence Platform

A world-class, futuristic React.js web application for CivicEye AI - an AI-powered smart road and environmental intelligence platform.

## 🌟 Features

### Core Capabilities
- **Road Intelligence**: Real-time monitoring and analysis of road conditions
- **Pothole Detection**: AI-powered identification of road damage
- **Garbage Detection**: Automated waste hotspot identification
- **Tree Monitoring**: Environmental health and vegetation tracking
- **GIS Mapping**: Advanced geographical intelligence system
- **Real-Time Analytics**: Instant data processing and anomaly detection
- **Municipality Dashboard**: Centralized platform for government officials
- **Public Reporting**: Community engagement and transparency

### Technology Stack
- **Frontend**: React 18 + TypeScript
- **Styling**: TailwindCSS with custom animations
- **Animations**: Framer Motion + GSAP
- **Data Visualization**: Recharts
- **Mapping**: Leaflet & React-Leaflet
- **3D Graphics**: Three.js
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Deployment Ready**: Optimized for Vercel/Azure

### Design Features
- ✨ Glassmorphism UI
- 🌀 Holographic overlays
- ✨ Glowing AI effects
- 📊 Cinematic gradients
- 🎬 Smooth transitions
- 🎨 Responsive design
- 📱 Mobile optimized
- ⚡ Performance optimized

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone or navigate to project
cd "d:\Claude Apps\CivicAIWeb\Web"

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5175` (or next available port)

### Build for Production

```bash
npm run build
```

This generates optimized production files in the `dist/` directory.

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.tsx              # Navigation with logo and menu
│   ├── Hero.tsx                # Hero section with animations
│   ├── PlatformOverview.tsx    # Platform features showcase
│   ├── HowItWorks.tsx          # Visual workflow explanation
│   ├── Dashboard.tsx           # Analytics dashboard
│   ├── AiTechnology.tsx        # AI stack showcase
│   ├── EnvironmentalImpact.tsx # Environmental metrics
│   ├── SocialImpact.tsx        # Global impact statistics
│   ├── CallToAction.tsx        # Final CTA section
│   ├── Footer.tsx              # Footer with links
│   └── AnimatedParticles.tsx   # Particle animation component
├── pages/
│   └── Home.tsx                # Main home page
├── App.tsx                     # Main app component
├── main.tsx                    # React entry point
└── index.css                   # Global styles & animations
```

## 🎨 Design System

### Color Palette
- **Primary**: Cyan (#06b6d4)
- **Secondary**: Green (#22c55e)
- **Dark**: Navy (#0f172a)
- **Background**: Gradient (#0f172a → #1a2f5f → #0f4c4c)

### Key Components
- **Glass Cards**: Semi-transparent cards with blur effect
- **Gradient Text**: Eye-catching gradient text effects
- **Animated Icons**: Interactive icon animations
- **Charts**: Custom animated data visualizations
- **Particles**: Floating animated particles in background

## 📊 Key Sections

### 1. Hero Section
- Animated logo with 3D effects
- Main tagline: "See Every Road. Protect Every City."
- Three CTA buttons
- Particle animations

### 2. Platform Overview
- 6 feature cards with hover effects
- Mini analytics charts
- Interactive hover states

### 3. How It Works
- 6-step workflow visualization
- Connected step indicators
- Process flow animations

### 4. Analytics Dashboard
- Real-time metrics display
- Interactive charts
- Live data visualization

### 5. AI Technology
- Technology stack showcase
- Feature highlights
- Animated tech cards

### 6. Environmental Impact
- Environmental metrics
- Green city transformation
- Impact statistics

### 7. Social Impact
- Global statistics
- City/citizen metrics
- Cost savings showcase

### 8. Call to Action
- Compelling headline
- Multiple CTA buttons
- Trust badges

## 🔧 Customization

### Colors
Edit `tailwind.config.js` to customize the color palette:
```javascript
colors: {
  'civic-dark': '#0f172a',
  'civic-blue': '#1a2f5f',
  'civic-green': '#22c55e',
  'civic-cyan': '#06b6d4',
}
```

### Animations
Customize animations in `src/index.css`:
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}
```

### Content
Update component content in individual component files in `src/components/`

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

All components are fully responsive with Tailwind CSS breakpoints.

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Azure Static Web Apps
1. Build: `npm run build`
2. Upload `dist/` folder
3. Configure routing for SPA

### Docker
Create a `Dockerfile` for containerized deployment.

## 📈 Performance

- **Bundle Size**: ~301KB (gzipped: ~94KB)
- **Build Time**: ~3.7s
- **Lighthouse Score**: Ready for optimization
- **SEO Optimized**: Meta tags and structured data included

## 🔐 Security

- ✅ ISO 27001 Ready
- ✅ Enterprise Security Patterns
- ✅ 99.9% Uptime SLA
- ✅ No sensitive data stored
- ✅ HTTPS ready

## 📚 Available Scripts

```bash
npm run dev      # Start dev server (Vite)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🌐 SEO Keywords

- Smart City AI
- Road Monitoring AI
- Environmental Intelligence
- Civic Infrastructure Monitoring
- GovTech Platform
- Environmental Monitoring System
- AI-powered Smart City

## 📝 License

Proprietary - CivicEye AI

## 👥 Support

For support, contact: hello@civiceyeai.com

---

**Built with ❤️ for smarter, safer cities**

**Tagline**: "See Every Road. Protect Every City."
