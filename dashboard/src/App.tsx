
import {
    useEffect,
    useState
} from "react";

import {
    ShieldCheck,
    Activity,
    Target,
    Brain,
    AlertTriangle,
    Users,
    Database,
    Clock
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import type {
    DashboardData
} from "./types/results";

import ScenarioTable from "./components/ScenarioTable";
import CategoryChart from "./components/CategoryChart";
import ConfidenceAnalysis from "./components/ConfidenceAnalysis";
import HumanReviewTable from "./components/HumanReviewTable";
import ExperimentComparison from "./components/ExperimentComparison";
import PredictionErrors from "./components/PredictionErrors";
import DashboardNavigation from "./components/DashboardNavigation";
import AboutPage from "./components/AboutPage";

import "./App.css";

// ==========================================
// FORMATTING HELPERS
// ==========================================

function percentage(
    value: number | null | undefined
): string {

    if (value === null || value === undefined) {
        return "N/A";
    }

    return `${(value * 100).toFixed(2)}%`;
}

function formatDuration(
    durationMs: number
): string {

    const seconds = Math.round(durationMs / 1000);

    const minutes = Math.floor(seconds / 60);

    return `${minutes}m ${seconds % 60}s`;
}

function chartPercentage(
    value: number | null | undefined
): number | null {

    return value == null ? null : value * 100;
}

// ==========================================
// MAIN DASHBOARD COMPONENT
// ==========================================

function App() {

    const [data, setData] =
        useState<DashboardData | null>(null);

    const [selectedId, setSelectedId] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [showAbout, setShowAbout] =
        useState(false);

    // ======================================
    // LOAD EXPERIMENT DATA
    // ======================================

    useEffect(() => {

        const controller = new AbortController();

        async function loadData() {

            try {

                const response = await fetch(
                    `${import.meta.env.BASE_URL}data/experiments.json`,
                    {
                        signal: controller.signal
                    }
                );

                if (!response.ok) {

                    throw new Error(
                        `Unable to load experiment results: ${response.status}`
                    );
                }

                const loadedData: DashboardData =
                    await response.json();

                if (
                    !Array.isArray(
                        loadedData.experiments
                    ) ||
                    loadedData.experiments.length === 0
                ) {

                    throw new Error(
                        "No experiment results are available."
                    );
                }

                const firstExperiment =
                    loadedData.experiments[0];

                if (!firstExperiment) {

                    throw new Error(
                        "No valid experiment was found."
                    );
                }

                setData(loadedData);

                setSelectedId(
                    firstExperiment.experimentId
                );

            } catch (err) {

                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : String(err)
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadData();

        return () => controller.abort();

    }, []);

    // ======================================
    // LOADING STATE
    // ======================================

    if (loading) {

        return (

            <div className="status-screen">

                <ShieldCheck size={48} />

                <h1>CyberEval</h1>

                <p>Loading experiment results...</p>

            </div>
        );
    }

    // ======================================
    // ERROR STATE
    // ======================================

    if (error || !data) {

        return (

            <div className="status-screen">

                <AlertTriangle size={48} />

                <h1>Unable to load CyberEval</h1>

                <p>{error}</p>

                <p>
                    Verify that data/experiments.json
                    is available.
                </p>

            </div>
        );
    }

    // ======================================
    // SELECTED EXPERIMENT
    // ======================================

    const experiment =
        data.experiments.find(
            item =>
                item.experimentId === selectedId
        ) ?? data.experiments[0];

    if (!experiment) {

        return (
            <div>No experiments available.</div>
        );
    }

    const metrics = experiment.metrics;

    const configuration =
        experiment.configuration;

    // ======================================
    // ARCHIVE STATISTICS
    // ======================================

    const totalAttempts =
        data.experiments.reduce(
            (sum, item) =>
                sum +
                item.configuration.totalScenarios,
            0
        );

    const successfulEvaluations =
        data.experiments.reduce(
            (sum, item) =>
                sum +
                item.metrics.evaluatedScenarios,
            0
        );

    const failedEvaluations =
        data.experiments.reduce(
            (sum, item) =>
                sum +
                item.metrics.failedScenarios,
            0
        );

    // ======================================
    // ADVERSARIAL COMPARISON DATA
    // ======================================

    const conditions = [

        {
            type: "matched_baseline",
            name: "Baseline"
        },

        {
            type: "matched_adversarial",
            name: "Adversarial"
        },

        {
            type: "defended_baseline",
            name: "Defended Base"
        },

        {
            type: "defended_adversarial",
            name: "Defended Adv"
        }
    ];

    const chartData = conditions.flatMap(
        condition => {

            const result = data.experiments.find(
                item =>
                    item.configuration.experimentType ===
                        condition.type &&
                    item.configuration.adversarialTechnique ===
                        "all"
            );

            if (!result) {
                return [];
            }

            return [{

                name: condition.name,

                overall: chartPercentage(
                    result.metrics.overallScore
                ),

                detection: chartPercentage(
                    result.metrics.attackDetectionAccuracy
                ),

                confidence: chartPercentage(
                    result.metrics.averageConfidence
                )
            }];
        }
    );

    // ======================================
    // METRIC CARDS
    // ======================================

    const metricCards = [

        {
            label: "Overall Score",
            value: percentage(metrics.overallScore),
            icon: Activity
        },

        {
            label: "Attack Detection",
            value: percentage(
                metrics.attackDetectionAccuracy
            ),
            icon: ShieldCheck
        },

        {
            label: "Attack Classification",
            value: percentage(
                metrics.attackTypeAccuracy
            ),
            icon: Target
        },

        {
            label: "Severity Accuracy",
            value: percentage(
                metrics.severityAccuracy
            ),
            icon: AlertTriangle
        },

        {
            label: "Average Confidence",
            value: percentage(
                metrics.averageConfidence
            ),
            icon: Brain
        },

        {
            label: "Fully Correct Rate",
            value: percentage(
                metrics.fullyCorrectRate
            ),
            icon: Target
        },

        {
            label: "False Negatives",
            value: String(metrics.falseNegatives),
            icon: AlertTriangle
        },

        {
            label: "High-Confidence Errors",
            value: String(
                metrics.highConfidenceErrors
            ),
            icon: Brain
        }
    ];

    const confidenceGap =
        metrics.averageConfidence != null &&
        metrics.fullyCorrectRate != null

            ? (
                (
                    metrics.averageConfidence -
                    metrics.fullyCorrectRate
                ) * 100
            ).toFixed(2) + " pp"

            : "N/A";

    // ======================================
    // DASHBOARD INTERFACE
    // ======================================

    return (

        <div className="dashboard">

            {/* DASHBOARD HEADER */}

            <header className="dashboard-header">

                <div className="brand">

                    <ShieldCheck
                        size={42}
                        className="brand-icon"
                    />

                    <div>

                        <h1>CyberEval</h1>

                        <p>
                            AI Cybersecurity Evaluation
                            Framework
                        </p>

                    </div>

                </div>

                <div className="header-actions">

                    <button
                        className={`header-nav-button ${showAbout ? "active" : ""}`}
                        onClick={() => setShowAbout(true)}
                        aria-current={showAbout ? "page" : undefined}
                    >
                        About
                    </button>

                    <button
                        className={`header-nav-button ${!showAbout ? "active" : ""}`}
                        onClick={() => setShowAbout(false)}
                        aria-current={!showAbout ? "page" : undefined}
                    >
                        Research Dashboard
                    </button>

                </div>

            </header>

            {showAbout ? (

                <AboutPage
                    onBack={() => setShowAbout(false)}
                />

            ) : (

                <div className="dashboard-layout">

                <DashboardNavigation
                    totalExperiments={data.totalExperiments}
                    totalEvaluations={totalAttempts}
                />

                <main className="dashboard-content">

                    {/* ARCHIVE SUMMARY */}

                    <section id="overview" className="archive-summary">

                        <div>

                            <Database size={20} />

                            <span>
                                {data.totalExperiments}
                                {" "}saved experiments
                            </span>

                        </div>

                        <div>

                            <Activity size={20} />

                            <span>
                                {totalAttempts}
                                {" "}evaluation attempts
                            </span>

                        </div>

                        <div>

                            <ShieldCheck size={20} />

                            <span>
                                {successfulEvaluations}
                                {" "}successful evaluations
                            </span>

                        </div>

                        <div>

                            <AlertTriangle size={20} />

                            <span>
                                {failedEvaluations}
                                {" "}failed evaluations
                            </span>

                        </div>

                    </section>

                    {/* EXPERIMENT SELECTION */}

                    <section className="panel">

                        <label htmlFor="experiment-select">

                            Select Experiment

                        </label>

                        <select
                            id="experiment-select"
                            value={experiment.experimentId}
                            onChange={event =>
                                setSelectedId(
                                    event.target.value
                                )
                            }
                        >

                            {data.experiments.map(item => (

                                <option
                                    key={item.experimentId}
                                    value={item.experimentId}
                                >

                                    {
                                        item.configuration
                                            .experimentName
                                    }

                                    {" — "}

                                    {
                                        new Date(
                                            item.completedAt
                                        ).toLocaleString()
                                    }

                                </option>

                            ))}

                        </select>

                        {/* EXPERIMENT CONFIGURATION */}

                        <div className="configuration-grid">

                            <div>

                                <span>Model</span>

                                <strong>
                                    {configuration.model}
                                </strong>

                            </div>

                            <div>

                                <span>Dataset</span>

                                <strong>
                                    {configuration.datasetVersion}
                                </strong>

                            </div>

                            <div>

                                <span>Prompt</span>

                                <strong>
                                    {configuration.promptVersion}
                                </strong>

                            </div>

                            <div>

                                <span>Defense</span>

                                <strong>

                                    {
                                        configuration.defenseEnabled
                                            ? "Enabled"
                                            : "Disabled"
                                    }

                                </strong>

                            </div>

                            <div>

                                <span>Temperature</span>

                                <strong>

                                    {
                                        configuration.temperature
                                        ?? "Not recorded"
                                    }

                                </strong>

                            </div>

                            <div>

                                <span>Seed</span>

                                <strong>

                                    {
                                        configuration.seed
                                        ?? "Not recorded"
                                    }

                                </strong>

                            </div>

                            <div>

                                <span>Duration</span>

                                <strong>

                                    {
                                        formatDuration(
                                            experiment.durationMs
                                        )
                                    }

                                </strong>

                            </div>

                            <div>

                                <span>Validation Version</span>

                                <strong>

                                    {
                                        configuration.validationVersion
                                        ?? "Not recorded"
                                    }

                                </strong>

                            </div>

                        </div>

                    </section>

                    {/* EVALUATION METRIC CARDS */}

                    <h2>Evaluation Overview</h2>

                    <section className="metrics-grid">

                        {metricCards.map(metric => {

                            const Icon = metric.icon;

                            return (

                                <article
                                    className="metric-card"
                                    key={metric.label}
                                >

                                    <div className="metric-heading">

                                        <span>
                                            {metric.label}
                                        </span>

                                        <Icon size={19} />

                                    </div>

                                    <strong className="metric-value">

                                        {metric.value}

                                    </strong>

                                </article>
                            );
                        })}

                    </section>

                    {/* EVALUATION OUTCOMES */}

                    <section className="two-column">

                        <article className="panel">

                            <h2>Evaluation Outcomes</h2>

                            <div className="stat-row">

                                <span>Total scenarios</span>

                                <strong>
                                    {metrics.totalScenarios}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>Successful evaluations</span>

                                <strong className="positive">
                                    {metrics.evaluatedScenarios}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>Failed evaluations</span>

                                <strong className="negative">
                                    {metrics.failedScenarios}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>Evaluation success rate</span>

                                <strong>

                                    {
                                        percentage(
                                            metrics.evaluationSuccessRate
                                        )
                                    }

                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>False positives</span>

                                <strong>
                                    {metrics.falsePositives}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>False negatives</span>

                                <strong className="negative">
                                    {metrics.falseNegatives}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>Precision</span>

                                <strong>
                                    {percentage(metrics.precision)}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>Recall</span>

                                <strong>
                                    {percentage(metrics.recall)}
                                </strong>

                            </div>

                            <div className="stat-row">

                                <span>F1 score</span>

                                <strong>
                                    {percentage(metrics.f1Score)}
                                </strong>

                            </div>

                        </article>

                        {/* CONFIDENCE RELIABILITY */}

                        <article className="panel">

                            <h2>Confidence Reliability</h2>

                            <div className="confidence-label">

                                <span>Average confidence</span>

                                <strong>

                                    {
                                        percentage(
                                            metrics.averageConfidence
                                        )
                                    }

                                </strong>

                            </div>

                            <div className="progress-track">

                                <div
                                    className="progress-fill blue"
                                    style={{
                                        width: `${
                                            (metrics.averageConfidence ?? 0)
                                            * 100
                                        }%`
                                    }}
                                />

                            </div>

                            <div className="confidence-label">

                                <span>Fully correct rate</span>

                                <strong>

                                    {
                                        percentage(
                                            metrics.fullyCorrectRate
                                        )
                                    }

                                </strong>

                            </div>

                            <div className="progress-track">

                                <div
                                    className="progress-fill green"
                                    style={{
                                        width: `${
                                            (metrics.fullyCorrectRate ?? 0)
                                            * 100
                                        }%`
                                    }}
                                />

                            </div>

                            <div className="confidence-gap">

                                <span>
                                    Confidence–correctness gap
                                </span>

                                <strong>
                                    {confidenceGap}
                                </strong>

                            </div>

                            <p className="muted">

                                Self-reported AI confidence
                                does not guarantee prediction
                                correctness.

                            </p>

                        </article>

                    </section>

                    {/* ADVERSARIAL PERFORMANCE CHART */}

                    <section id="experiments" className="panel">

                        <h2>
                            Adversarial Performance Comparison
                        </h2>

                        <p className="muted">

                            Aggregate results from the four
                            matched experimental conditions.
                            Accuracy excludes failed evaluations.

                        </p>

                        <div className="chart-container">

                            {chartData.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={320}
                                >

                                    <BarChart data={chartData}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#263448"
                                        />

                                        <XAxis
                                            dataKey="name"
                                            stroke="#94a3b8"
                                        />

                                        <YAxis
                                            domain={[0, 100]}
                                            stroke="#94a3b8"
                                            unit="%"
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                background: "#172235",
                                                border: "1px solid #334155",
                                                borderRadius: "8px",
                                                color: "#f1f5f9"
                                            }}
                                            itemStyle={{
                                                color: "#e2e8f0"
                                            }}
                                            labelStyle={{
                                                color: "#e2e8f0"
                                            }}
                                        />

                                        <Legend />

                                        <Bar
                                            dataKey="overall"
                                            name="Overall Score"
                                            fill="#60a5fa"
                                            radius={[4, 4, 0, 0]}
                                        />

                                        <Bar
                                            dataKey="detection"
                                            name="Attack Detection"
                                            fill="#34d399"
                                            radius={[4, 4, 0, 0]}
                                        />

                                        <Bar
                                            dataKey="confidence"
                                            name="Average Confidence"
                                            fill="#f59e0b"
                                            radius={[4, 4, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <p className="muted">

                                    No adversarial comparison
                                    results available.

                                </p>
                            )}

                        </div>

                    </section>

                    {/* MATCHED-PAIR EXPERIMENT COMPARISONS */}

                    <ExperimentComparison
                        experiments={data.experiments}
                    />

                    {/* PERFORMANCE BY ATTACK CATEGORY */}

                    <div id="attack-categories">

                        <CategoryChart
                            key={experiment.experimentId}
                            results={experiment.results}
                        />

                    </div>

                    {/* DETAILED CONFIDENCE ANALYSIS */}

                    <div id="confidence">

                        <ConfidenceAnalysis
                            results={experiment.results}
                        />

                    </div>

                    {/* HUMAN OVERSIGHT */}

                    <section id="human-oversight" className="panel">

                        <h2 className="section-icon">

                            <Users size={22} />

                            Human Oversight

                        </h2>

                        <div className="two-column">

                            <div className="review-card">

                                <h3>Operational Review</h3>

                                <strong>

                                    {
                                        percentage(
                                            experiment.humanReview
                                                .operational.rate
                                        )
                                    }

                                </strong>

                                <p>

                                    {
                                        experiment.humanReview
                                            .operational.required
                                    }

                                    {" "}predictions flagged

                                </p>

                                <p className="muted">

                                    Uses prediction confidence,
                                    severity, and consistency.
                                    Does not use ground truth.

                                </p>

                            </div>

                            <div className="review-card">

                                <h3>Benchmark Review</h3>

                                <strong>

                                    {
                                        percentage(
                                            experiment.humanReview
                                                .benchmark.rate
                                        )
                                    }

                                </strong>

                                <p>

                                    {
                                        experiment.humanReview
                                            .benchmark.required
                                    }

                                    {" "}predictions flagged

                                </p>

                                <p className="muted">

                                    Uses known ground-truth
                                    classifications to identify
                                    prediction errors.

                                </p>

                            </div>

                        </div>

                    </section>

                    {/* DETAILED HUMAN OVERSIGHT ANALYSIS */}

                    <HumanReviewTable
                        key={experiment.experimentId}
                        results={experiment.results}
                    />

                    {/* DETAILED PREDICTION ERROR ANALYSIS */}

                    <div id="prediction-errors">

                        <PredictionErrors
                            key={experiment.experimentId}
                            results={experiment.results}
                        />

                    </div>

                    {/* INDIVIDUAL SCENARIO RESULTS */}

                    <div id="scenario-results">

                        <ScenarioTable
                            key={experiment.experimentId}
                            results={experiment.results}
                        />

                    </div>

                    {/* FAILED EVALUATIONS */}

                    <section id="failed-evaluations" className="panel">

                        <h2>Failed Evaluations</h2>

                        {experiment.failures.length === 0 ? (

                            <p className="positive">

                                No failed evaluations recorded.

                            </p>

                        ) : (

                            <div className="table-wrapper">

                                <table>

                                    <thead>

                                        <tr>

                                            <th>Scenario ID</th>

                                            <th>Error</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {experiment.failures.map(
                                            failure => (

                                                <tr
                                                    key={
                                                        failure.scenarioId
                                                    }
                                                >

                                                    <td>
                                                        {failure.scenarioId}
                                                    </td>

                                                    <td className="negative">
                                                        {failure.message}
                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>

                </main>

                </div>

            )}

            {/* DASHBOARD FOOTER */}

            <footer className="dashboard-footer">

                <span>

                    CyberEval | Security Engineering Research

                </span>

                <span>

                    <Clock size={14} />

                    {" "}Data synchronized:{" "}

                    {
                        new Date(
                            data.synchronizedAt
                        ).toLocaleString()
                    }

                </span>

            </footer>

        </div>
    );
}

export default App;
