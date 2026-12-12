import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './fonts/fonts.css'
import './styles.css'
import { Showcase } from './showcase/Showcase.tsx'

async function loadAdmin() {
  const module = await import('./admin/Admin.tsx')
  return { default: module.Admin }
}

const Admin = lazy(loadAdmin)

function AdminPage() {
  return (
    <Suspense fallback={null}>
      <Admin />
    </Suspense>
  )
}

const path = location.pathname.replace(/\/$/, '')
const isAdminPage = path === '/admin'
const root = createRoot(document.getElementById('root')!)

root.render(isAdminPage ? <AdminPage /> : <Showcase />)
