import { useState, useEffect } from 'react'
import { getAllContent } from '../api'
import Header from '../components/Header'
import Hero from '../components/sections/Hero'
import About from '../components/sections/About'
import Experience from '../components/sections/Experience'
import Expertise from '../components/sections/Expertise'
import Education from '../components/sections/Education'
import Achievements from '../components/sections/Achievements'
import Contact from '../components/sections/Contact'
import { ArrowUp } from '../components/Icons'

export default function Portfolio() {
  const [sections, setSections] = useState({})
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    getAllContent()
      .then(({ data }) => {
        const map = {}
        data.sections.forEach((s) => { map[s.section_key] = s })
        setSections(map)
        setProfile(data.profile)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
      </div>
    )
  }

  return (
    <>
      <Header />
      <main>
        <Hero data={sections.hero} profile={profile} />
        <About data={sections.about} profile={profile} />
        <Experience data={sections.experience} />
        <Expertise data={sections.expertise} />
        <Education data={sections.education} />
        <Achievements data={sections.achievements} />
        <Contact data={sections.contact} />
      </main>
      <footer className="footer">
        <p>
          © 2026 <strong>Iyappan M</strong> · Agri-Commodity Trader ·{' '}
          <a href="mailto:iyappanm2003@gmail.com">iyappanm2003@gmail.com</a>
        </p>
      </footer>
      
      {showScrollTop && (
        <button className="scroll-to-top" onClick={scrollToTop} aria-label="Back to Top">
          <ArrowUp style={{ width: 18, height: 18 }} />
        </button>
      )}
    </>
  )
}
