import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar/Navbar'
import AssignmentsPage from './pages/AssignmentsPage/AssignmentsPage'
import AttemptPage from './pages/AttemptPage/AttemptPage'
import LoginPage from './pages/AuthPage/LoginPage'
import RegisterPage from './pages/AuthPage/RegisterPage'

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                    <Navbar />
                    <main style={{ flex: 1 }}>
                        <Routes>
                            <Route path="/" element={<Navigate to="/assignments" replace />} />
                            <Route path="/assignments" element={<AssignmentsPage />} />
                            <Route path="/assignments/:id" element={<AttemptPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                        </Routes>
                    </main>
                </div>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
