import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { SearchPreview } from './components/SearchPreview'
import { HowItWorks } from './components/HowItWorks'
import { Specialties } from './components/Specialties'
import { Benefits } from './components/Benefits'
import { Stats } from './components/Stats'
import { Testimonials } from './components/Testimonials'
import { Faq } from './components/Faq'
import { CtaSection } from './components/CtaSection'
import { Footer } from './components/Footer'
import './App.css'

function App() {
  return (
    <div className="meetdoc-app">
      <Navbar />
      <main>
        <Hero />
        <SearchPreview />
        <HowItWorks />
        <Specialties />
        <Benefits />
        <Stats />
        <Testimonials />
        <Faq />
        <CtaSection />
      </main>
      <Footer />
    </div>
  )
}

export default App
