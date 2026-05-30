import Hero from '../components/Hero'
import PlatformOverview from '../components/PlatformOverview'
import HowItWorks from '../components/HowItWorks'
import Dashboard from '../components/Dashboard'
import AiTechnology from '../components/AiTechnology'
import EnvironmentalImpact from '../components/EnvironmentalImpact'
import SocialImpact from '../components/SocialImpact'
import CallToAction from '../components/CallToAction'

const Home = () => {
  return (
    <main className="overflow-hidden">
      <Hero />
      <PlatformOverview />
      <HowItWorks />
      <Dashboard />
      <AiTechnology />
      <EnvironmentalImpact />
      <SocialImpact />
      <CallToAction />
    </main>
  )
}

export default Home
