import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import "./global.css"

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { AuthProvider } from './context/AuthContext'
import { SalesProvider } from './context/SalesContext'
import { NetworkProvider } from './provider/NetworkProvider'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

// Create a new router instance
export const router = createRouter({ routeTree })
export const queryClient = new QueryClient()

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SalesProvider>
            <NetworkProvider>
                <RouterProvider router={router} />
            </NetworkProvider>
          </SalesProvider>
        </AuthProvider>
      </QueryClientProvider>
      <Toaster />
    </StrictMode>
  )
}