import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import '@fontsource/ibm-plex-mono/400.css'
import './fonts/fonts.css'
import './styles.css'
import { Admin } from './admin/Admin.tsx'
import { Showcase } from './showcase/Showcase.tsx'

const path = location.pathname.replace(/\/$/, '')
const isAdminPage = path === '/admin'
const root = createRoot(document.getElementById('root')!)

root.render(isAdminPage ? <Admin /> : <Showcase />)
