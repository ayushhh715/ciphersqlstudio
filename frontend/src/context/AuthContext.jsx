import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(() => localStorage.getItem('cipherToken'))
    const [loading, setLoading] = useState(true)

    // Verify token on app load
    useEffect(() => {
        const initAuth = async () => {
            if (token) {
                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
                    const { data } = await api.get('/auth/me')
                    setUser(data.user)
                } catch {
                    // Token expired / invalid
                    localStorage.removeItem('cipherToken')
                    setToken(null)
                    delete api.defaults.headers.common['Authorization']
                }
            }
            setLoading(false)
        }
        initAuth()
    }, [token])

    const login = useCallback(async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        localStorage.setItem('cipherToken', data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setToken(data.token)
        setUser(data.user)
        return data.user
    }, [])

    const register = useCallback(async (username, email, password) => {
        const { data } = await api.post('/auth/register', { username, email, password })
        localStorage.setItem('cipherToken', data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setToken(data.token)
        setUser(data.user)
        return data.user
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('cipherToken')
        delete api.defaults.headers.common['Authorization']
        setToken(null)
        setUser(null)
    }, [])

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used within AuthProvider')
    return ctx
}
