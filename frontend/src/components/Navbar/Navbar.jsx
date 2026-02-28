import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './Navbar.module.scss'

const DatabaseIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
)

const MenuIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
)

const CloseIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
)

export default function Navbar() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = () => {
        logout()
        setMenuOpen(false)
        navigate('/assignments')
    }

    const isActive = (path) => location.pathname.startsWith(path)

    return (
        <nav className={styles.navbar} role="navigation" aria-label="Main navigation">
            <div className={styles.navbar__container}>
                {/* Logo */}
                <Link to="/assignments" className={styles.navbar__logo} aria-label="CipherSQLStudio Home">
                    <span className={styles.navbar__logo__icon}>
                        <DatabaseIcon />
                    </span>
                    <span className={styles.navbar__logo__text}>
                        <span className={styles.navbar__logo__cipher}>Cipher</span>
                        <span className={styles.navbar__logo__sql}>SQL</span>
                        <span className={styles.navbar__logo__studio}>Studio</span>
                    </span>
                </Link>

                {/* Desktop Nav Links */}
                <div className={styles.navbar__links} role="menubar">
                    <Link
                        to="/assignments"
                        id="nav-assignments"
                        className={`${styles.navbar__link} ${isActive('/assignments') ? styles['navbar__link--active'] : ''}`}
                        role="menuitem"
                    >
                        Assignments
                    </Link>
                </div>

                {/* Auth Section */}
                <div className={styles.navbar__auth}>
                    {user ? (
                        <div className={styles.navbar__user}>
                            <span className={styles.navbar__user__avatar}>
                                {user.username.charAt(0).toUpperCase()}
                            </span>
                            <span className={styles.navbar__user__name}>{user.username}</span>
                            <button
                                id="nav-logout-btn"
                                className={styles.navbar__btn__ghost}
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className={styles.navbar__auth__buttons}>
                            <Link to="/login" id="nav-login-btn" className={styles.navbar__btn__ghost}>
                                Log in
                            </Link>
                            <Link to="/register" id="nav-register-btn" className={styles.navbar__btn__primary}>
                                Sign up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger */}
                <button
                    id="nav-menu-toggle"
                    className={styles.navbar__hamburger}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <CloseIcon /> : <MenuIcon />}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className={styles.navbar__mobile} role="menu">
                    <Link
                        to="/assignments"
                        className={styles.navbar__mobile__link}
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                    >
                        Assignments
                    </Link>
                    {user ? (
                        <>
                            <span className={styles.navbar__mobile__user}>👤 {user.username}</span>
                            <button className={styles.navbar__mobile__logout} onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className={styles.navbar__mobile__link} onClick={() => setMenuOpen(false)}>
                                Log in
                            </Link>
                            <Link to="/register" className={`${styles.navbar__mobile__link} ${styles['navbar__mobile__link--cta']}`} onClick={() => setMenuOpen(false)}>
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    )
}
