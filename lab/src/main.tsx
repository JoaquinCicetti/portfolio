import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import '@fontsource/ibm-plex-mono/400.css'
import './styles.css'
import { Showcase } from './showcase/Showcase.tsx'

const root = createRoot(document.getElementById('root')!)

root.render(<Showcase />)
