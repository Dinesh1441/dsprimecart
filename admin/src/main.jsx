import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'  // ← must be this package
import App from './App.jsx'
import './index.css'
import "@opencorestack/opengridx/styles";
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from "./context/AuthContext";


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter >
    <AuthProvider>
      <App />
      <Toaster />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)