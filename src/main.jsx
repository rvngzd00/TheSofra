import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/base.css'
import './styles/home.css'
import './styles/pages.css'
const root = document.getElementById('root')
const app = (
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
)
if (root.dataset.path?.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') && !location.search)
  hydrateRoot(root, app)
else createRoot(root).render(app)
