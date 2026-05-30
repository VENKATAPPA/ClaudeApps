import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles/theme.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Listings from './pages/Listings'
import PropertyDetail from './pages/PropertyDetail'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Agents from './pages/Agents'
import EMICalculator from './pages/EMICalculator'
import About from './pages/About'
import Contact from './pages/Contact'
import PostProperty from './pages/PostProperty'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/properties/buy" element={<Listings type="Residential" listing="Buy" />} />
        <Route path="/properties/rent" element={<Listings type="Residential" listing="Rent" />} />
        <Route path="/properties/commercial" element={<Listings type="Commercial" listing="Buy" />} />
        <Route path="/properties/agricultural" element={<Listings type="Agricultural" listing="Buy" />} />
        <Route path="/properties/plots" element={<Listings type="Land" listing="Buy" />} />
        <Route path="/properties/:slug" element={<PropertyDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/emi-calculator" element={<EMICalculator />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/post-property" element={<PostProperty />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}
