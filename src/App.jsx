import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import ChatPage from './pages/ChatPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'
import Header from './components/Header.jsx'

const queryClient = new QueryClient()

const App = ({ socket }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <Notifications />


        <BrowserRouter>
          <Header />

          <Routes>
            <Route
              path="/"
              element={(
                <PrivateRoute>
                  <ChatPage socket={socket} />
                </PrivateRoute>
              )}
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </MantineProvider>
    </QueryClientProvider>
  )
}

export default App