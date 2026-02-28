import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import styles from './AssignmentsPage.module.scss'

const DIFFICULTY_COLORS = {
    easy: 'easy',
    medium: 'medium',
    hard: 'hard',
}

const DIFFICULTY_ICONS = {
    easy: '◈',
    medium: '◈◈',
    hard: '◈◈◈',
}

const TOPIC_ICONS = {
    'aggregation': '∑',
    'join': '⋈',
    'join + aggregation': '⋈∑',
    'subquery': '⊂',
    'select': '►',
    'default': '▸',
}

const AssignmentCard = ({ assignment, onClick }) => {
    const difficulty = assignment.difficulty?.toLowerCase()

    return (
        <article
            className={styles.card}
            onClick={onClick}
            tabIndex={0}
            role="button"
            aria-label={`Open assignment: ${assignment.title}`}
            onKeyDown={(e) => e.key === 'Enter' && onClick()}
            id={`assignment-card-${assignment._id}`}
        >
            <div className={styles.card__header}>
                <span className={styles.card__topic__icon}>
                    {TOPIC_ICONS[assignment.topic?.toLowerCase()] || TOPIC_ICONS.default}
                </span>
                <span className={`${styles.card__difficulty} ${styles[`card__difficulty--${difficulty}`]}`}>
                    <span>{DIFFICULTY_ICONS[difficulty]}</span>
                    {assignment.difficulty}
                </span>
            </div>

            <h2 className={styles.card__title}>{assignment.title}</h2>
            <p className={styles.card__description}>{assignment.description}</p>

            <div className={styles.card__footer}>
                <div className={styles.card__tags}>
                    <span className={styles.card__topic}>{assignment.topic}</span>
                    {assignment.tags?.slice(0, 2).map((tag) => (
                        <span key={tag} className={styles.card__tag}>#{tag}</span>
                    ))}
                </div>
                <span className={styles.card__arrow}>→</span>
            </div>
        </article>
    )
}

const FilterButton = ({ active, onClick, children, id }) => (
    <button
        id={id}
        className={`${styles.filter__btn} ${active ? styles['filter__btn--active'] : ''}`}
        onClick={onClick}
    >
        {children}
    </button>
)

export default function AssignmentsPage() {
    const [assignments, setAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [difficultyFilter, setDifficultyFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                setLoading(true)
                const params = {}
                if (difficultyFilter !== 'all') params.difficulty = difficultyFilter
                const { data } = await api.get('/assignments', { params })
                setAssignments(data.assignments)
                setError(null)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        fetchAssignments()
    }, [difficultyFilter])

    const filtered = assignments.filter((a) => {
        if (!searchQuery) return true
        const q = searchQuery.toLowerCase()
        return (
            a.title.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q) ||
            a.topic.toLowerCase().includes(q) ||
            a.tags?.some((t) => t.toLowerCase().includes(q))
        )
    })

    return (
        <div className={styles.page}>
            {/* Hero Banner */}
            <section className={styles.hero}>
                <div className={styles.hero__glow} aria-hidden="true" />
                <div className={styles.hero__content}>
                    <div className={styles.hero__badge}>
                        <span>⚡</span> Interactive SQL Learning
                    </div>
                    <h1 className={styles.hero__title}>
                        Master SQL with <span className="text-gradient">Real Queries</span>
                    </h1>
                    <p className={styles.hero__subtitle}>
                        Practice against live datasets, get AI-powered hints, and level up your SQL skills.
                    </p>

                    {/* Search */}
                    <div className={styles.hero__search}>
                        <span className={styles.hero__search__icon}>🔍</span>
                        <input
                            id="assignment-search-input"
                            type="search"
                            placeholder="Search assignments, topics, tags..."
                            className={styles.hero__search__input}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Search assignments"
                        />
                    </div>
                </div>
            </section>

            {/* Filter Bar */}
            <section className={styles.filters} aria-label="Difficulty filters">
                <div className={styles.filters__container}>
                    <span className={styles.filters__label}>Filter by difficulty:</span>
                    <div className={styles.filters__buttons} role="group">
                        {['all', 'easy', 'medium', 'hard'].map((d) => (
                            <FilterButton
                                key={d}
                                id={`filter-${d}`}
                                active={difficultyFilter === d}
                                onClick={() => setDifficultyFilter(d)}
                            >
                                {d.charAt(0).toUpperCase() + d.slice(1)}
                            </FilterButton>
                        ))}
                    </div>
                    <span className={styles.filters__count}>
                        {loading ? '...' : `${filtered.length} assignment${filtered.length !== 1 ? 's' : ''}`}
                    </span>
                </div>
            </section>

            {/* Assignment Grid */}
            <section className={styles.content}>
                <div className={styles.grid__container}>
                    {loading ? (
                        <div className={styles.skeleton__grid} aria-label="Loading assignments">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className={`${styles.skeleton__card} skeleton`} />
                            ))}
                        </div>
                    ) : error ? (
                        <div className={styles.error} role="alert">
                            <span className={styles.error__icon}>⚠️</span>
                            <p>{error}</p>
                            <button id="retry-btn" className={styles.error__retry} onClick={() => setDifficultyFilter('all')}>
                                Try Again
                            </button>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className={styles.empty} role="status">
                            <span className={styles.empty__icon}>🔎</span>
                            <p>No assignments found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className={styles.grid}>
                            {filtered.map((assignment, idx) => (
                                <div
                                    key={assignment._id}
                                    style={{ animationDelay: `${idx * 60}ms` }}
                                    className={styles.grid__item}
                                >
                                    <AssignmentCard
                                        assignment={assignment}
                                        onClick={() => navigate(`/assignments/${assignment._id}`)}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
