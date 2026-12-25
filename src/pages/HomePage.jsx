import { useState } from 'react'
import { AboutSection } from '../components/home/AboutSection.jsx'
import { ChiefGuestSection } from '../components/home/ChiefGuestSection.jsx'
import { FunEventsSection } from '../components/home/FunEventsSection.jsx'
import { HeroSection } from '../components/home/HeroSection.jsx'
import { NonTechnicalEventsSection } from '../components/home/NonTechnicalEventsSection.jsx'
import { PrizesSection } from '../components/home/PrizesSection.jsx'
import { RegisterJourneyModal } from '../components/home/RegisterJourneyModal.jsx'
import { TechnicalEventsSection } from '../components/home/TechnicalEventsSection.jsx'
import { PageLayout } from '../components/layout/PageLayout.jsx'

export function HomePage() {
  const [registerModalOpen, setRegisterModalOpen] = useState(false)

  const openModal = () => setRegisterModalOpen(true)
  const closeModal = () => setRegisterModalOpen(false)

  return (
    <PageLayout navMode="home" onRegisterClick={openModal} mainClassName="">
      <HeroSection onRegisterClick={openModal} />
      <AboutSection />
      <TechnicalEventsSection />
      <NonTechnicalEventsSection />
      <ChiefGuestSection />
      <PrizesSection />
      <FunEventsSection />
      <RegisterJourneyModal open={registerModalOpen} onClose={closeModal} />
    </PageLayout>
  )
}
