import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Portal, navigation } from './layouts/Portal'
import { useDemo } from './data/useDemo'
import { Landing, Login } from './pages/Public'
import { Member } from './pages/Member'
import { Farmer } from './pages/Farmer'
import './styles/main.css'

const currentRoute = () => window.location.hash.replace(/^#\/?/, '')
const oasisPhoto = new URL(`${import.meta.env.BASE_URL}images/liwa-oasis.webp`, document.baseURI)
document.documentElement.style.setProperty('--oasis-photo', `url("${oasisPhoto.href}")`)

function App() {
  const [route, setRoute] = useState(currentRoute)
  const demo = useDemo()
  const { setNotice } = demo
  const [section, destination, id] = route.split('/')
  useEffect(() => {
    function changeRoute() {
      setRoute(currentRoute())
      setNotice('')
    }
    window.addEventListener('hashchange', changeRoute)
    return () => window.removeEventListener('hashchange', changeRoute)
  }, [setNotice])
  useEffect(() => {
    if (section === 'explore' || section === 'about') {
      const target = document.getElementById(section)
      target?.setAttribute('tabindex', '-1')
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
      return
    }
    window.scrollTo(0, 0)
    const main = document.getElementById('main-content')
    main?.setAttribute('tabindex', '-1')
    main?.focus({ preventScroll: true })
  }, [route, section])

  if (section === 'member' || section === 'farmer') {
    const page = navigation[section].some(([key]) => key === destination) ? destination : 'overview'
    return <Portal role={section} page={page} notice={demo.notice}>
      {section === 'member' ? <Member key={page} page={page} id={id} demo={demo} /> : <Farmer page={page} demo={demo} />}
    </Portal>
  }
  if (section === 'login') return <Login destination={navigation.member.some(([key]) => key === destination) ? destination : undefined} />
  return <Landing />
}

createRoot(document.getElementById('root')!).render(<App />)
