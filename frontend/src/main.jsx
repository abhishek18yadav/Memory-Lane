import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#fffdf8',
              color: '#3a2e28',
              border: '1px solid #e6d9c1',
              fontFamily: 'Lora, Georgia, serif',
              boxShadow: '0 10px 30px -12px rgba(58,46,40,.35)',
            },
            success: { iconTheme: { primary: '#7b8b6a', secondary: '#fffdf8' } },
            error: { iconTheme: { primary: '#9c4a2c', secondary: '#fffdf8' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
