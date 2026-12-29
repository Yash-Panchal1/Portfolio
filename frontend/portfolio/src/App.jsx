import { useState, useEffect } from 'react'
import BootScreen from './screens/BootScreen'
import LoginScreen from './screens/LoginScreen'
import WelcomeScreen from './screens/WelcomeScreen'
import DesktopScreen from './screens/DesktopScreen'
import ShutdownScreen from './screens/ShutdownScreen'
import { playClick, playLogoff } from './utils/sound'
import './App.css'

// Screens: boot -> login -> welcome -> desktop -> shutdown -> boot
export default function App() {
  const [screen, setScreen] = useState('boot')

  const handleLogOff = () => {
    playLogoff()
    setScreen('login')
  }

  const handleShutdown = () => {
    setScreen('shutdown')
  }

  // Preload and pre-decode desktop wallpaper & icons during boot/login so opening desktop has zero lag
  useEffect(() => {
    const assetsToPreload = [
      '/assets/wallpapers/yash-xp.jpg',
      '/assets/icons/windows-logo-sm.png',
      '/assets/icons/about-me.webp',
      '/assets/icons/my-resume.webp',
      '/assets/icons/my-projects.webp',
      '/assets/icons/contact-me.webp',
    ]
    assetsToPreload.forEach((src) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      if (img.decode) {
        img.decode().catch(() => {})
      }
    })
  }, [])

  useEffect(() => {
    const handleGlobalClick = (e) => {
      // Don't play generic click sound on logoff button so logoff audio plays cleanly
      if (e.target.closest('[data-logoff="true"]')) return

      // Trigger click sound when clicking buttons, links, or role="button" elements
      const target = e.target.closest('button, a, [role="button"], input[type="submit"], input[type="button"], .desktop-icon, .start-menu-item, .login-user-card')
      if (target) {
        playClick()
      }
    }

    document.addEventListener('click', handleGlobalClick, true)
    return () => {
      document.removeEventListener('click', handleGlobalClick, true)
    }
  }, [])

  return (
    <div className="app-root">
      {screen === 'boot'     && <BootScreen     onDone={() => setScreen('login')} />}
      {screen === 'login'    && <LoginScreen    onLogin={() => setScreen('welcome')} />}
      {screen === 'welcome'  && <WelcomeScreen  onDone={() => setScreen('desktop')} />}
      {screen === 'desktop'  && <DesktopScreen  onLogOff={handleLogOff} onShutdown={handleShutdown} />}
      {screen === 'shutdown' && <ShutdownScreen onPowerOn={() => setScreen('boot')} />}
    </div>
  )
}
