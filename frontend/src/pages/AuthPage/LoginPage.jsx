import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './AuthPage.module.scss'

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            await login(form.email, form.password)
            navigate('/assignments')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={styles.page}>
            <div className={styles.glow} aria-hidden="true" />
            <div className={styles.card}>
                <div className={styles.card__header}>
                    <div className={styles.card__icon}>⚡</div>
                    <h1 className={styles.card__title}>Welcome back</h1>
                    <p className={styles.card__subtitle}>Log in to continue your SQL journey</p>
                </div>

                {error && (
                    <div className={styles.error__banner} role="alert">{error}</div>
                )}

                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                    <div className={styles.form__group}>
                        <label htmlFor="login-email" className={styles.form__label}>Email</label>
                        <input
                            id="login-email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            className={styles.form__input}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="login-password" className={styles.form__label}>Password</label>
                        <input
                            id="login-password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            className={styles.form__input}
                            placeholder="••••••••"
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button
                        id="login-submit-btn"
                        type="submit"
                        className={styles.submit__btn}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>

                <p className={styles.card__footer}>
                    Don't have an account?{' '}
                    <Link to="/register" className={styles.card__footer__link}>Sign up</Link>
                </p>
            </div>
        </div>
    )
}
