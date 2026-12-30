import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { restoreSession } from './api/auth'
import { Toaster } from './components/ui/Toaster'
import { router } from './router'
import './styles/tokens.css'

// Gọi ngoài component để StrictMode không chạy hai lần.
void restoreSession()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster />
  </StrictMode>,
)
