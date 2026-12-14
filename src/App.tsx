
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Education from './components/Education'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import AmbientEffects from './components/AmbientEffects'
import CommandPalette from './components/CommandPalette'
import ScrollSpine from './components/ScrollSpine'
import { closeVault, usePortfolioInteractive } from './lib/portfolioState'

const Admin = lazy(() => import('./components/Admin'))
const AdminLogin = lazy(() => import('./components/AdminLogin'))
const Lab = lazy(() => import('./components/Lab'))
const PersonalSpace = lazy(() => import('./components/PersonalSpace'))

function VaultRouterBridge() {
  const { vaultOpen } = usePortfolioInteractive()
  const navigate = useNavigate()

  useEffect(() => {
    if (!vaultOpen) return
    closeVault()
    navigate('/personal')
  }, [vaultOpen, navigate])

  return null
}

function Portfolio() {
  return (
    <>
      <Navbar />
      <ScrollSpine />
      <main>
        <Hero />
        <About />
        <Education />
        <Experience />
        <Skills />
        <Projects />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

function RouteLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#101010] text-[#f3f0e9]">
      <p className="text-xs uppercase tracking-[0.3em] text-[#d6ad54]">
        Loading...
      </p>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AmbientEffects />
      <CommandPalette />
      <VaultRouterBridge />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<Portfolio />} />
          <Route path="/personal" element={<PersonalSpace />} />
          <Route path="/honey" element={<PersonalSpace />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin-login" element={<AdminLogin />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
