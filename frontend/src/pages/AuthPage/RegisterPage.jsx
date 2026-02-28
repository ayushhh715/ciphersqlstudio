import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './AuthPage.module.scss'

export default function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' })
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (form.password !== form.confirmPassword) {
            return setError('Passwords do not match.')
        }
        if (form.password.length < 6) {
            return setError('Password must be at least 6 characters.')
        }

        setLoading(true)
        try {
            await register(form.username, form.email, form.password)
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
                    <div className={styles.card__icon}>🎓</div>
                    <h1 className={styles.card__title}>Create account</h1>
                    <p className={styles.card__subtitle}>Start your SQL learning journey today</p>
                </div>

                {error && (
                    <div className={styles.error__banner} role="alert">{error}</div>
                )}

                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                    <div className={styles.form__group}>
                        <label htmlFor="reg-username" className={styles.form__label}>Username</label>
                        <input
                            id="reg-username"
                            name="username"
                            type="text"
                            value={form.username}
                            onChange={handleChange}
                            className={styles.form__input}
                            placeholder="sqlwizard42"
                            autoComplete="username"
                            minLength={3}
                            required
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="reg-email" className={styles.form__label}>Email</label>
                        <input
                            id="reg-email"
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
                        <label htmlFor="reg-password" className={styles.form__label}>Password</label>
                        <input
                            id="reg-password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            className={styles.form__input}
                            placeholder="Min 6 characters"
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />
                    </div>

                    <div className={styles.form__group}>
                        <label htmlFor="reg-confirm-password" className={styles.form__label}>Confirm Password</label>
                        <input
                            id="reg-confirm-password"
                            name="confirmPassword"
                            type="password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            className={styles.form__input}
                            placeholder="Re-enter password"
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        id="register-submit-btn"
                        type="submit"
                        className={styles.submit__btn}
                        disabled={loading}
                    >
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className={styles.card__footer}>
                    Already have an account?{' '}
                    <Link to="/login" className={styles.card__footer__link}>Log in</Link>
                </p>
            </div>
        </div>
    )
}
