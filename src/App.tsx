import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { ThemeProvider } from './components/ThemeProvider';
import { ClerkProvider } from '@clerk/clerk-react'

import { Toaster } from 'sonner';

function App() {
  const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

  if (!PUBLISHABLE_KEY) {
    throw new Error('Add Clerk Publishable Key to the .env file')
  }

  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <BrowserRouter>
        <ThemeProvider defaultTheme="system" storageKey="inventory-theme">
          <AppRoutes />
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </BrowserRouter>
    </ClerkProvider>
  );
}

export default App;
