import { useNavigate } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { SearchPreview } from '../components/SearchPreview'
import { HowItWorks } from '../components/HowItWorks'
import { Specialties } from '../components/Specialties'
import { Benefits } from '../components/Benefits'
import { Stats } from '../components/Stats'
import { Testimonials } from '../components/Testimonials'
import { Faq } from '../components/Faq'
import { CtaSection } from '../components/CtaSection'

export const HomePage = () => {
  const navigate = useNavigate()

  return (
    <div className="home-page-view">
      <Hero />
      <SearchPreview />
      <HowItWorks />
      <Specialties />
      <Benefits />
      <Stats />
      <Testimonials />
      <Faq />
      <CtaSection onOpenAuthNotice={() => navigate('/register')} />
    </div>
  )
}

