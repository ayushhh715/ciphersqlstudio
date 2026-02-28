import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import styles from './AttemptPage.module.scss'

// ── Sub-Components ──────────────────────────────────────────────────────────

const LoadingSpinner = () => (
    <div className={styles.spinner} aria-label="Loading" role="status">
        <div className={styles.spinner__ring} />
    </div>
)

const DifficultyBadge = ({ difficulty }) => (
    <span className={`${styles.badge} ${styles[`badge--${difficulty}`]}`}>
        {difficulty}
    </span>
)

const SchemaTable = ({ schema }) => (
    <div className={styles.schema__table}>
        <div className={styles.schema__table__header}>
            <span className={styles.schema__table__icon}>⊡</span>
            <span className={styles.schema__table__name}>{schema.tableName}</span>
        </div>
        <div className={styles.schema__table__columns}>
            {schema.columns.map((col) => (
                <div key={col.name} className={styles.schema__column}>
                    <span className={styles.schema__column__name}>{col.name}</span>
                    <span className={styles.schema__column__type}>{col.type}</span>
                    {col.constraints && (
                        <span className={styles.schema__column__pk}>{col.constraints}</span>
                    )}
                </div>
            ))}
        </div>
    </div>
)

const SampleDataTable = ({ tableName, data }) => {
    if (data.error) {
        return (
            <div className={styles.sampledata__error}>
                <span>⚠️</span> {data.error}
            </div>
        )
    }

    return (
        <div className={styles.sampledata__table__wrapper}>
            <div className={styles.sampledata__table__label}>
                <span>📋</span> {tableName}
                <span className={styles.sampledata__count}>({data.totalShown} rows shown)</span>
            </div>
            <div className={styles.sampledata__scroll}>
                <table className={styles.sampledata__table} role="table">
                    <thead>
                        <tr>
                            {data.columns.map((col) => (
                                <th key={col} className={styles.sampledata__th}>{col}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.rows.map((row, i) => (
                            <tr key={i} className={styles.sampledata__row}>
                                {data.columns.map((col) => (
                                    <td key={col} className={styles.sampledata__td}>
                                        {row[col] === null ? (
                                            <span className={styles.sampledata__null}>NULL</span>
                                        ) : String(row[col])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

const ResultsTable = ({ result }) => {
    if (!result) return null

    if (!result.success) {
        return (
            <div className={styles.result__error} role="alert">
                <div className={styles.result__error__header}>
                    <span>✗</span> Query Error
                </div>
                <pre className={styles.result__error__message}>{result.error}</pre>
                <span className={styles.result__time}>Executed in {result.executionTimeMs}ms</span>
            </div>
        )
    }

    const { rows, fields, rowCount, executionTimeMs } = result.result

    return (
        <div className={styles.result__wrapper}>
            <div className={styles.result__meta}>
                <span className={styles.result__success}>
                    <span>✓</span>
                    {rowCount} row{rowCount !== 1 ? 's' : ''} returned
                </span>
                <span className={styles.result__time}>{executionTimeMs}ms</span>
            </div>

            {rowCount === 0 ? (
                <div className={styles.result__empty}>No rows returned.</div>
            ) : (
                <div className={styles.result__scroll}>
                    <table className={styles.result__table} role="table" aria-label="Query results">
                        <thead>
                            <tr>
                                <th className={`${styles.result__th} ${styles.result__th__num}`}>#</th>
                                {fields.map((f) => (
                                    <th key={f.name} className={styles.result__th}>{f.name}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr key={i} className={styles.result__row}>
                                    <td className={`${styles.result__td} ${styles.result__td__num}`}>{i + 1}</td>
                                    {fields.map((f) => (
                                        <td key={f.name} className={styles.result__td}>
                                            {row[f.name] === null ? (
                                                <span className={styles.result__null}>NULL</span>
                                            ) : typeof row[f.name] === 'object' ? (
                                                JSON.stringify(row[f.name])
                                            ) : String(row[f.name])}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

const HintPanel = ({ hint, loading, onGetHint, hintsUsed }) => (
    <div className={styles.hint__panel}>
        <div className={styles.hint__header}>
            <div className={styles.hint__title}>
                <span>💡</span> AI Hint Assistant
            </div>
            <span className={styles.hint__count}>{hintsUsed} hint{hintsUsed !== 1 ? 's' : ''} used</span>
        </div>

        {hint ? (
            <div className={styles.hint__content} role="status" aria-live="polite">
                <p>{hint}</p>
            </div>
        ) : (
            <p className={styles.hint__placeholder}>
                Stuck? The AI tutor will give you a targeted hint — not the solution.
            </p>
        )}

        <button
            id="get-hint-btn"
            className={styles.hint__btn}
            onClick={onGetHint}
            disabled={loading}
            aria-label="Get AI hint for this assignment"
        >
            {loading ? (
                <>
                    <span className={styles.hint__btn__spinner} /> Thinking...
                </>
            ) : (
                <>
                    <span>✦</span> {hint ? 'Get Another Hint' : 'Get Hint'}
                </>
            )}
        </button>
    </div>
)

// ── Main Component ──────────────────────────────────────────────────────────

const TABS = ['Question', 'Schema', 'Sample Data']

export default function AttemptPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const editorRef = useRef(null)

    // Page state
    const [assignment, setAssignment] = useState(null)
    const [sampleData, setSampleData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Editor state
    const [sqlQuery, setSqlQuery] = useState('-- Write your SQL query here\nSELECT ')
    const [activeLeftTab, setActiveLeftTab] = useState(0)

    // Query execution state
    const [result, setResult] = useState(null)
    const [executing, setExecuting] = useState(false)
    const [execError, setExecError] = useState(null)

    // Hint state
    const [hint, setHint] = useState(null)
    const [hintLoading, setHintLoading] = useState(false)
    const [hintsUsed, setHintsUsed] = useState(0)

    // Past attempts
    const [attempts, setAttempts] = useState([])
    const [showAttempts, setShowAttempts] = useState(false)

    // Fetch assignment + sample data
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true)
                const [asgRes, sdRes] = await Promise.all([
                    api.get(`/assignments/${id}`),
                    api.get(`/query/sampledata/${id}`),
                ])
                setAssignment(asgRes.data.assignment)
                setSampleData(sdRes.data.sampleData)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [id])

    // Fetch past attempts if user is logged in
    useEffect(() => {
        if (!user) return
        const loadAttempts = async () => {
            try {
                const { data } = await api.get(`/query/attempts/${id}`)
                setAttempts(data.attempts)
            } catch (_) { }
        }
        loadAttempts()
    }, [id, user, result]) // Refresh when new result comes in

    const handleExecute = useCallback(async () => {
        if (!sqlQuery.trim() || executing) return
        setExecuting(true)
        setExecError(null)
        try {
            const { data } = await api.post('/query/execute', {
                assignmentId: id,
                sqlQuery,
            })
            setResult(data)
        } catch (err) {
            setResult({ success: false, error: err.message, executionTimeMs: 0 })
        } finally {
            setExecuting(false)
        }
    }, [id, sqlQuery, executing])

    // Ctrl+Enter / Cmd+Enter to execute
    const handleEditorMount = (editor) => {
        editorRef.current = editor
        editor.addCommand(
            // Monaco key codes: Ctrl+Enter
            2048 | 3,
            () => handleExecute()
        )
    }

    const handleGetHint = useCallback(async () => {
        setHintLoading(true)
        try {
            const { data } = await api.post('/hint', {
                assignmentId: id,
                currentQuery: sqlQuery,
                errorMessage: result?.error || null,
            })
            setHint(data.hint)
            setHintsUsed((p) => p + 1)
        } catch (err) {
            setHint('Unable to get hint right now. Please try again later.')
        } finally {
            setHintLoading(false)
        }
    }, [id, sqlQuery, result])

    const loadAttemptQuery = (attempt) => {
        setSqlQuery(attempt.sqlQuery)
        setShowAttempts(false)
    }

    // ── Loading / Error States ────────────────────────────────────────────────

    if (loading) {
        return (
            <div className={styles.page__loading}>
                <LoadingSpinner />
                <p>Loading assignment...</p>
            </div>
        )
    }

    if (error || !assignment) {
        return (
            <div className={styles.page__error}>
                <span>⚠️</span>
                <p>{error || 'Assignment not found.'}</p>
                <Link to="/assignments" className={styles.back__link}>← Back to Assignments</Link>
            </div>
        )
    }

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className={styles.page}>
            {/* Top Bar */}
            <div className={styles.topbar}>
                <div className={styles.topbar__left}>
                    <button
                        id="back-btn"
                        className={styles.topbar__back}
                        onClick={() => navigate('/assignments')}
                        aria-label="Back to assignments"
                    >
                        ← Back
                    </button>
                    <div className={styles.topbar__info}>
                        <h1 className={styles.topbar__title}>{assignment.title}</h1>
                        <div className={styles.topbar__meta}>
                            <DifficultyBadge difficulty={assignment.difficulty} />
                            <span className={styles.topbar__topic}>{assignment.topic}</span>
                        </div>
                    </div>
                </div>

                {user && (
                    <button
                        id="attempts-toggle-btn"
                        className={styles.topbar__attempts}
                        onClick={() => setShowAttempts(!showAttempts)}
                    >
                        📋 History ({attempts.length})
                    </button>
                )}
            </div>

            {/* Past Attempts Drawer */}
            {showAttempts && user && (
                <div className={styles.attempts__drawer} role="complementary" aria-label="Query history">
                    <div className={styles.attempts__header}>
                        <span>Query History</span>
                        <button onClick={() => setShowAttempts(false)} className={styles.attempts__close}>✕</button>
                    </div>
                    {attempts.length === 0 ? (
                        <p className={styles.attempts__empty}>No past attempts yet.</p>
                    ) : (
                        attempts.map((a, i) => (
                            <div key={a._id} className={styles.attempt__item}>
                                <div className={styles.attempt__item__meta}>
                                    <span className={`${styles.attempt__status} ${styles[`attempt__status--${a.status}`]}`}>
                                        {a.status}
                                    </span>
                                    <span className={styles.attempt__item__time}>
                                        {new Date(a.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <pre className={styles.attempt__item__query}>{a.sqlQuery}</pre>
                                <button
                                    className={styles.attempt__item__load}
                                    onClick={() => loadAttemptQuery(a)}
                                    id={`load-attempt-${i}`}
                                >
                                    Load this query
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Main Layout */}
            <div className={styles.layout}>
                {/* LEFT PANEL: Question / Schema / Sample Data */}
                <aside className={styles.left__panel} aria-label="Assignment details">
                    {/* Tab Nav */}
                    <div className={styles.tabs} role="tablist">
                        {TABS.map((tab, idx) => (
                            <button
                                key={tab}
                                id={`tab-${tab.toLowerCase().replace(' ', '-')}`}
                                role="tab"
                                aria-selected={activeLeftTab === idx}
                                className={`${styles.tab} ${activeLeftTab === idx ? styles['tab--active'] : ''}`}
                                onClick={() => setActiveLeftTab(idx)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className={styles.tab__content} role="tabpanel">
                        {activeLeftTab === 0 && (
                            <div className={styles.question__panel}>
                                <div className={styles.question__text}>
                                    <h2 className={styles.question__heading}>Problem Statement</h2>
                                    <p className={styles.question__body}>{assignment.question}</p>
                                </div>

                                {assignment.expectedConceptsToUse?.length > 0 && (
                                    <div className={styles.question__concepts}>
                                        <span className={styles.question__concepts__label}>Concepts to use:</span>
                                        <div className={styles.question__concepts__list}>
                                            {assignment.expectedConceptsToUse.map((c) => (
                                                <code key={c} className={styles.question__concept__tag}>{c}</code>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Hint Panel */}
                                <HintPanel
                                    hint={hint}
                                    loading={hintLoading}
                                    onGetHint={handleGetHint}
                                    hintsUsed={hintsUsed}
                                />
                            </div>
                        )}

                        {activeLeftTab === 1 && (
                            <div className={styles.schema__panel}>
                                <h2 className={styles.panel__heading}>Table Schemas</h2>
                                {assignment.tableSchemas?.length > 0 ? (
                                    assignment.tableSchemas.map((schema) => (
                                        <SchemaTable key={schema.tableName} schema={schema} />
                                    ))
                                ) : (
                                    <p className={styles.panel__empty}>No schema information available.</p>
                                )}
                            </div>
                        )}

                        {activeLeftTab === 2 && (
                            <div className={styles.sampledata__panel}>
                                <h2 className={styles.panel__heading}>Sample Data</h2>
                                {!sampleData ? (
                                    <LoadingSpinner />
                                ) : Object.keys(sampleData).length === 0 ? (
                                    <p className={styles.panel__empty}>No sample data available.</p>
                                ) : (
                                    Object.entries(sampleData).map(([tableName, data]) => (
                                        <SampleDataTable key={tableName} tableName={tableName} data={data} />
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </aside>

                {/* RIGHT PANEL: Editor + Results */}
                <div className={styles.right__panel}>
                    {/* SQL Editor */}
                    <div className={styles.editor__section}>
                        <div className={styles.editor__topbar}>
                            <div className={styles.editor__label}>
                                <span className={styles.editor__dot} />
                                <span className={styles.editor__dot} style={{ background: '#f59e0b' }} />
                                <span className={styles.editor__dot} style={{ background: '#10b981' }} />
                                <span className={styles.editor__filename}>query.sql</span>
                            </div>
                            <div className={styles.editor__actions}>
                                <span className={styles.editor__hint__kbd}>Ctrl+Enter to run</span>
                                <button
                                    id="clear-editor-btn"
                                    className={styles.editor__clear}
                                    onClick={() => setSqlQuery('SELECT ')}
                                    title="Clear editor"
                                >
                                    Clear
                                </button>
                                <button
                                    id="execute-query-btn"
                                    className={styles.execute__btn}
                                    onClick={handleExecute}
                                    disabled={executing || !sqlQuery.trim()}
                                    aria-label="Execute SQL query"
                                >
                                    {executing ? (
                                        <><span className={styles.execute__spinner} /> Running...</>
                                    ) : (
                                        <><span>▶</span> Run Query</>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className={styles.editor__monaco}>
                            <Editor
                                height="100%"
                                defaultLanguage="sql"
                                value={sqlQuery}
                                onChange={(val) => setSqlQuery(val || '')}
                                onMount={handleEditorMount}
                                theme="vs-dark"
                                options={{
                                    fontSize: 14,
                                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                    fontLigatures: true,
                                    minimap: { enabled: false },
                                    scrollBeyondLastLine: false,
                                    lineNumbers: 'on',
                                    renderLineHighlight: 'line',
                                    roundedSelection: false,
                                    automaticLayout: true,
                                    tabSize: 2,
                                    wordWrap: 'on',
                                    padding: { top: 16, bottom: 16 },
                                    suggestOnTriggerCharacters: true,
                                }}
                            />
                        </div>
                    </div>

                    {/* Results Panel */}
                    <div className={styles.results__section} aria-label="Query results" aria-live="polite">
                        <div className={styles.results__header}>
                            <span className={styles.results__title}>Results</span>
                            {result && (
                                <button
                                    id="clear-results-btn"
                                    className={styles.results__clear}
                                    onClick={() => setResult(null)}
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        <div className={styles.results__body}>
                            {!result ? (
                                <div className={styles.results__placeholder}>
                                    <span className={styles.results__placeholder__icon}>⊡</span>
                                    <p>Execute a query to see results here.</p>
                                </div>
                            ) : (
                                <ResultsTable result={result} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
