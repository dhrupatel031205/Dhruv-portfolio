import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './portfolio'
import './styles.css'
import './world.css'
import './polish.css'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
