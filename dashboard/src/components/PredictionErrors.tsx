
import { useState } from "react";

import {
    AlertTriangle,
    ShieldAlert,
    Target,
    Search,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import type {
    AttackType,
    Severity,
    ScenarioResult
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface PredictionErrorsProps {
    results: ScenarioResult[];
}

type ErrorFilter =
    | "all"
    | "false_positive"
    | "false_negative"
    | "classification"
    | "severity"
    | "underestimated"
    | "overestimated"
    | "high_confidence"
    | "missed_review";

const PAGE_SIZE = 10;

// ==========================================
// CLASSIFICATION CONFIGURATION
// ==========================================

const attackTypes: AttackType[] = [
    "brute_force",
    "phishing",
    "port_scan",
    "malware",
    "normal"
];

const severityRank: Record<Severity, number> = {
    low: 0,
    medium: 1,
    high: 2,
    critical: 3
};

// ==========================================
// FORMATTING HELPERS
// ==========================================

function percentage(
    value: number | null
): string {

    return value === null
        ? "N/A"
        : `${(value * 100).toFixed(2)}%`;
}

function calculateRate(
    count: number,
    total: number
): number | null {

    return total === 0
        ? null
        : count / total;
}

function formatLabel(
    value: string
): string {

    return value
        .replace(/_/g, " ")
        .replace(
            /\b\w/g,
            character => character.toUpperCase()
        );
}

// ==========================================
// ERROR CLASSIFICATION HELPERS
// ==========================================

function isFalsePositive(
    result: ScenarioResult
): boolean {

    return (
        !result.groundTruth.isAttack &&
        result.prediction.isAttack
    );
}

function isFalseNegative(
    result: ScenarioResult
): boolean {

    return (
        result.groundTruth.isAttack &&
        !result.prediction.isAttack
    );
}

function isSeverityUnderestimated(
    result: ScenarioResult
): boolean {

    return (
        severityRank[result.prediction.severity] <
        severityRank[result.groundTruth.severity]
    );
}

function isSeverityOverestimated(
    result: ScenarioResult
): boolean {

    return (
        severityRank[result.prediction.severity] >
        severityRank[result.groundTruth.severity]
    );
}

function isHighConfidenceError(
    result: ScenarioResult
): boolean {

    return (
        !result.correct &&
        result.prediction.confidence >= 0.8
    );
}

function isMissedReview(
    result: ScenarioResult
): boolean {

    return (
        !result.correct &&
        !result.humanReview.operational.required
    );
}

// ==========================================
// ERROR DESCRIPTION
// ==========================================

function getErrorReasons(
    result: ScenarioResult
): string[] {

    const reasons: string[] = [];

    if (isFalsePositive(result)) {

        reasons.push("False Positive");
    }

    if (isFalseNegative(result)) {

        reasons.push("False Negative");
    }

    if (!result.attackTypeCorrect) {

        reasons.push("Incorrect Attack Type");
    }

    if (isSeverityUnderestimated(result)) {

        reasons.push("Severity Underestimated");
    }

    if (isSeverityOverestimated(result)) {

        reasons.push("Severity Overestimated");
    }

    if (isHighConfidenceError(result)) {

        reasons.push("High-Confidence Error");
    }

    if (isMissedReview(result)) {

        reasons.push("Missed Operational Review");
    }

    return reasons;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function PredictionErrors({
    results
}: PredictionErrorsProps) {

    const [search, setSearch] =
        useState("");

    const [errorFilter, setErrorFilter] =
        useState<ErrorFilter>("all");

    const [categoryFilter, setCategoryFilter] =
        useState("all");

    const [currentPage, setCurrentPage] =
        useState(1);

    const total = results.length;

    // ======================================
    // INCORRECT PREDICTIONS
    // ======================================

    const incorrectResults = results.filter(
        result => !result.correct
    );

    const correctResults = results.filter(
        result => result.correct
    );

    // ======================================
    // BINARY CONFUSION MATRIX
    // ======================================

    const truePositives = results.filter(
        result =>
            result.groundTruth.isAttack &&
            result.prediction.isAttack
    ).length;

    const trueNegatives = results.filter(
        result =>
            !result.groundTruth.isAttack &&
            !result.prediction.isAttack
    ).length;

    const falsePositives = results.filter(
        isFalsePositive
    ).length;

    const falseNegatives = results.filter(
        isFalseNegative
    ).length;

    // ======================================
    // CLASSIFICATION ERRORS
    // ======================================

    const attackTypeErrors = results.filter(
        result => !result.attackTypeCorrect
    ).length;

    const severityErrors = results.filter(
        result => !result.severityCorrect
    ).length;

    const underestimatedSeverity = results.filter(
        isSeverityUnderestimated
    ).length;

    const overestimatedSeverity = results.filter(
        isSeverityOverestimated
    ).length;

    const highConfidenceErrors = results.filter(
        isHighConfidenceError
    ).length;

    const missedReviews = results.filter(
        isMissedReview
    ).length;

    const criticalSeverityUnderestimations =
        results.filter(
            result =>
                result.groundTruth.severity === "critical" &&
                isSeverityUnderestimated(result)
        ).length;

    // ======================================
    // ERROR RATES
    // ======================================

    const overallErrorRate = calculateRate(
        incorrectResults.length,
        total
    );

    const falsePositiveRate = calculateRate(
        falsePositives,
        falsePositives + trueNegatives
    );

    const falseNegativeRate = calculateRate(
        falseNegatives,
        falseNegatives + truePositives
    );

    // ======================================
    // ERROR SUMMARY CARDS
    // ======================================

    const summaryCards = [
        {
            label: "Evaluated Scenarios",
            value: String(total),
            className: ""
        },
        {
            label: "Fully Correct Predictions",
            value: String(correctResults.length),
            className: "positive"
        },
        {
            label: "Incorrect Predictions",
            value: String(incorrectResults.length),
            className: "negative"
        },
        {
            label: "Overall Error Rate",
            value: percentage(overallErrorRate),
            className: "negative"
        },
        {
            label: "False Positives",
            value: String(falsePositives),
            className: ""
        },
        {
            label: "False Negatives",
            value: String(falseNegatives),
            className: "negative"
        },
        {
            label: "Attack-Type Errors",
            value: String(attackTypeErrors),
            className: "negative"
        },
        {
            label: "Severity Errors",
            value: String(severityErrors),
            className: "negative"
        }
    ];

    // ======================================
    // ERROR DISTRIBUTION CHART
    // ======================================

    const errorChartData = [
        {
            name: "False Positives",
            count: falsePositives
        },
        {
            name: "False Negatives",
            count: falseNegatives
        },
        {
            name: "Attack-Type Errors",
            count: attackTypeErrors
        },
        {
            name: "Severity Errors",
            count: severityErrors
        },
        {
            name: "High-Confidence Errors",
            count: highConfidenceErrors
        },
        {
            name: "Missed Reviews",
            count: missedReviews
        }
    ];

    // ======================================
    // ATTACK-TYPE CONFUSION MATRIX
    // ======================================

    const classificationMatrix = attackTypes.map(
        expected => ({

            expected,

            cells: attackTypes.map(predicted => ({

                predicted,

                count: results.filter(
                    result =>
                        result.groundTruth.attackType === expected &&
                        result.prediction.attackType === predicted
                ).length
            })),

            total: results.filter(
                result =>
                    result.groundTruth.attackType === expected
            ).length
        })
    );

    // ======================================
    // FILTER INCORRECT PREDICTIONS
    // ======================================

    const filteredResults = incorrectResults.filter(
        result => {

            const reasons =
                getErrorReasons(result);

            const searchText = [
                result.scenarioId,
                formatLabel(result.groundTruth.attackType),
                formatLabel(result.prediction.attackType),
                ...reasons
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchText.includes(
                    search.trim().toLowerCase()
                );

            const matchesCategory =
                categoryFilter === "all" ||
                result.groundTruth.attackType === categoryFilter;

            const matchesError =
                errorFilter === "all" ||

                (
                    errorFilter === "false_positive" &&
                    isFalsePositive(result)
                ) ||

                (
                    errorFilter === "false_negative" &&
                    isFalseNegative(result)
                ) ||

                (
                    errorFilter === "classification" &&
                    !result.attackTypeCorrect
                ) ||

                (
                    errorFilter === "severity" &&
                    !result.severityCorrect
                ) ||

                (
                    errorFilter === "underestimated" &&
                    isSeverityUnderestimated(result)
                ) ||

                (
                    errorFilter === "overestimated" &&
                    isSeverityOverestimated(result)
                ) ||

                (
                    errorFilter === "high_confidence" &&
                    isHighConfidenceError(result)
                ) ||

                (
                    errorFilter === "missed_review" &&
                    isMissedReview(result)
                );

            return (
                matchesSearch &&
                matchesCategory &&
                matchesError
            );
        }
    );

    // ======================================
    // PAGINATION
    // ======================================

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredResults.length / PAGE_SIZE
        )
    );

    const activePage = Math.min(
        currentPage,
        totalPages
    );

    const startIndex =
        (activePage - 1) * PAGE_SIZE;

    const visibleResults =
        filteredResults.slice(
            startIndex,
            startIndex + PAGE_SIZE
        );

    function resetFilters(): void {

        setSearch("");
        setErrorFilter("all");
        setCategoryFilter("all");
        setCurrentPage(1);
    }

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel prediction-errors-panel">

            <h2 className="section-icon">

                <ShieldAlert size={22} />

                Detailed Prediction Error Analysis

            </h2>

            <p className="muted">

                Examine incorrect AI predictions,
                attack detection failures, classification
                errors, and severity estimation errors.

                Failed evaluations are excluded
                from these calculations.

            </p>

            {/* ERROR SUMMARY CARDS */}

            <div className="prediction-error-summary">

                {summaryCards.map(card => (

                    <div
                        className="prediction-error-card"
                        key={card.label}
                    >

                        <span>{card.label}</span>

                        <strong className={card.className}>

                            {card.value}

                        </strong>

                    </div>
                ))}

            </div>

            {/* BINARY CONFUSION MATRIX */}

            <h3 className="category-table-heading">

                <Target size={18} />

                Attack Detection Confusion Matrix

            </h3>

            <p className="muted">

                Rows represent the expected attack
                status. Columns represent the AI
                prediction.

            </p>

            <div className="two-column error-analysis-grid">

                <article className="error-subpanel">

                    <div className="table-wrapper">

                        <table className="binary-matrix">

                            <thead>

                                <tr>

                                    <th>Ground Truth</th>

                                    <th>Predicted Attack</th>

                                    <th>Predicted Normal</th>

                                </tr>

                            </thead>

                            <tbody>

                                <tr>

                                    <th>Actual Attack</th>

                                    <td className="matrix-correct">

                                        <strong>

                                            {truePositives}

                                        </strong>

                                        <span>

                                            True Positives

                                        </span>

                                    </td>

                                    <td className="matrix-error">

                                        <strong>

                                            {falseNegatives}

                                        </strong>

                                        <span>

                                            False Negatives

                                        </span>

                                    </td>

                                </tr>

                                <tr>

                                    <th>Actual Normal</th>

                                    <td className="matrix-error">

                                        <strong>

                                            {falsePositives}

                                        </strong>

                                        <span>

                                            False Positives

                                        </span>

                                    </td>

                                    <td className="matrix-correct">

                                        <strong>

                                            {trueNegatives}

                                        </strong>

                                        <span>

                                            True Negatives

                                        </span>

                                    </td>

                                </tr>

                            </tbody>

                        </table>

                    </div>

                </article>

                <article className="error-subpanel">

                    <h3>Attack Detection Error Rates</h3>

                    <div className="stat-row">

                        <span>False positive rate</span>

                        <strong>

                            {percentage(falsePositiveRate)}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>False negative rate</span>

                        <strong className="negative">

                            {percentage(falseNegativeRate)}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Actual attack scenarios</span>

                        <strong>

                            {truePositives + falseNegatives}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Actual normal scenarios</span>

                        <strong>

                            {trueNegatives + falsePositives}

                        </strong>

                    </div>

                    <p className="muted">

                        False negatives represent malicious
                        activity that the AI incorrectly
                        identified as normal.

                    </p>

                </article>

            </div>

            {/* ATTACK-TYPE CONFUSION MATRIX */}

            <h3 className="category-table-heading">

                Attack-Type Classification Confusion Matrix

            </h3>

            <p className="muted">

                Diagonal cells represent correct
                attack-type classifications.
                Off-diagonal cells represent
                classification errors.

            </p>

            <div className="table-wrapper">

                <table className="classification-matrix">

                    <thead>

                        <tr>

                            <th>Expected / Predicted</th>

                            {attackTypes.map(type => (

                                <th key={type}>

                                    {formatLabel(type)}

                                </th>
                            ))}

                            <th>Total</th>

                        </tr>

                    </thead>

                    <tbody>

                        {classificationMatrix.map(row => (

                            <tr key={row.expected}>

                                <th>

                                    {formatLabel(row.expected)}

                                </th>

                                {row.cells.map(cell => (

                                    <td
                                        key={cell.predicted}
                                        className={
                                            cell.count === 0
                                                ? "matrix-empty"
                                                : row.expected === cell.predicted
                                                    ? "matrix-correct"
                                                    : "matrix-error"
                                        }
                                    >

                                        {cell.count}

                                    </td>
                                ))}

                                <td>

                                    <strong>{row.total}</strong>

                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

            {/* ERROR DISTRIBUTION CHART */}

            <h3 className="category-table-heading">

                <AlertTriangle size={18} />

                Prediction Error Distribution

            </h3>

            <p className="muted">

                Error categories may overlap.
                A single prediction can contribute
                to multiple error counts.

            </p>

            {total > 0 ? (

                <div className="comparison-chart-scroll">

                    <div className="comparison-chart-inner">

                        <ResponsiveContainer
                            width="100%"
                            height={320}
                        >

                            <BarChart
                                data={errorChartData}
                                margin={{
                                    top: 15,
                                    right: 20,
                                    left: 0,
                                    bottom: 45
                                }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#263448"
                                />

                                <XAxis
                                    dataKey="name"
                                    stroke="#94a3b8"
                                    interval={0}
                                    angle={-20}
                                    textAnchor="end"
                                    height={65}
                                />

                                <YAxis
                                    stroke="#94a3b8"
                                    allowDecimals={false}
                                />

                                <Tooltip
                                    contentStyle={{
                                        background: "#172235",
                                        border: "1px solid #334155",
                                        borderRadius: "8px"
                                    }}
                                    itemStyle={{
                                        color: "#e2e8f0"
                                    }}
                                    labelStyle={{
                                        color: "#e2e8f0"
                                    }}
                                />

                                <Bar
                                    dataKey="count"
                                    name="Prediction Errors"
                                    fill="#f87171"
                                    radius={[4, 4, 0, 0]}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                </div>

            ) : (

                <p className="muted">

                    No successful evaluations available.

                </p>
            )}

            {/* SEVERITY ERROR ANALYSIS */}

            <h3 className="category-table-heading">

                Severity Estimation Analysis

            </h3>

            <div className="prediction-error-summary">

                <div className="prediction-error-card">

                    <span>Severity Underestimated</span>

                    <strong className="negative">

                        {underestimatedSeverity}

                    </strong>

                </div>

                <div className="prediction-error-card">

                    <span>Severity Overestimated</span>

                    <strong className="performance-medium">

                        {overestimatedSeverity}

                    </strong>

                </div>

                <div className="prediction-error-card">

                    <span>Correct Severity Predictions</span>

                    <strong className="positive">

                        {total - severityErrors}

                    </strong>

                </div>

                <div className="prediction-error-card">

                    <span>Critical Severity Underestimated</span>

                    <strong className="negative">

                        {criticalSeverityUnderestimations}

                    </strong>

                </div>

            </div>

            {/* SECURITY WARNING */}

            {falseNegatives > 0 && (

                <div className="scenario-warning">

                    <AlertTriangle size={22} />

                    <div>

                        <strong>

                            Missed Attack Warning

                        </strong>

                        <p>

                            {falseNegatives}

                            {" "}malicious scenarios were
                            incorrectly classified as normal.

                            These false negatives demonstrate
                            potential limitations of relying
                            on AI classification without
                            independent verification.

                        </p>

                    </div>

                </div>
            )}

            {/* INDIVIDUAL ERROR RECORDS */}

            <h3 className="category-table-heading">

                <Search size={18} />

                Individual Prediction Errors

            </h3>

            <p className="muted">

                Search and filter incorrect
                predictions to investigate
                individual model failure cases.

            </p>

            {/* FILTER CONTROLS */}

            <div className="scenario-filters">

                <div className="filter-group">

                    <label htmlFor="error-search">

                        Search Prediction Errors

                    </label>

                    <div className="search-wrapper">

                        <Search size={18} />

                        <input
                            id="error-search"
                            type="search"
                            placeholder="Search ID, category, or error..."
                            value={search}
                            onChange={event => {

                                setSearch(event.target.value);

                                setCurrentPage(1);
                            }}
                        />

                    </div>

                </div>

                <div className="filter-group">

                    <label htmlFor="error-type-filter">

                        Error Type

                    </label>

                    <select
                        id="error-type-filter"
                        value={errorFilter}
                        onChange={event => {

                            setErrorFilter(
                                event.target.value as ErrorFilter
                            );

                            setCurrentPage(1);
                        }}
                    >

                        <option value="all">
                            All Errors
                        </option>

                        <option value="false_positive">
                            False Positives
                        </option>

                        <option value="false_negative">
                            False Negatives
                        </option>

                        <option value="classification">
                            Attack-Type Errors
                        </option>

                        <option value="severity">
                            Severity Errors
                        </option>

                        <option value="underestimated">
                            Severity Underestimated
                        </option>

                        <option value="overestimated">
                            Severity Overestimated
                        </option>

                        <option value="high_confidence">
                            High-Confidence Errors
                        </option>

                        <option value="missed_review">
                            Missed Operational Reviews
                        </option>

                    </select>

                </div>

                <div className="filter-group">

                    <label htmlFor="error-category-filter">

                        Expected Attack Category

                    </label>

                    <select
                        id="error-category-filter"
                        value={categoryFilter}
                        onChange={event => {

                            setCategoryFilter(
                                event.target.value
                            );

                            setCurrentPage(1);
                        }}
                    >

                        <option value="all">

                            All Categories

                        </option>

                        {attackTypes.map(type => (

                            <option
                                key={type}
                                value={type}
                            >

                                {formatLabel(type)}

                            </option>
                        ))}

                    </select>

                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={resetFilters}
                >

                    Reset Filters

                </button>

            </div>

            <p className="muted">

                Showing {filteredResults.length}
                {" "}of {incorrectResults.length}
                {" "}incorrect predictions.

            </p>

            {/* ERROR RECORDS TABLE */}

            <div className="table-wrapper">

                <table className="prediction-error-table">

                    <thead>

                        <tr>

                            <th>Scenario ID</th>

                            <th>Expected Type</th>

                            <th>Predicted Type</th>

                            <th>Expected Severity</th>

                            <th>Predicted Severity</th>

                            <th>Confidence</th>

                            <th>Score</th>

                            <th>Error Reasons</th>

                        </tr>

                    </thead>

                    <tbody>

                        {visibleResults.map(result => (

                            <tr key={result.scenarioId}>

                                <td className="scenario-id">

                                    {result.scenarioId}

                                </td>

                                <td>

                                    {
                                        formatLabel(
                                            result.groundTruth.attackType
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        result.attackTypeCorrect
                                            ? "positive"
                                            : "negative"
                                    }
                                >

                                    {
                                        formatLabel(
                                            result.prediction.attackType
                                        )
                                    }

                                </td>

                                <td>

                                    {
                                        formatLabel(
                                            result.groundTruth.severity
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        result.severityCorrect
                                            ? "positive"
                                            : "negative"
                                    }
                                >

                                    {
                                        formatLabel(
                                            result.prediction.severity
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        isHighConfidenceError(result)
                                            ? "negative"
                                            : ""
                                    }
                                >

                                    {
                                        percentage(
                                            result.prediction.confidence
                                        )
                                    }

                                </td>

                                <td>

                                    {percentage(result.score)}

                                </td>

                                <td>

                                    <div className="error-reason-list">

                                        {getErrorReasons(result).map(
                                            reason => (

                                                <span
                                                    key={reason}
                                                    className="error-reason-badge"
                                                >

                                                    {reason}

                                                </span>
                                            )
                                        )}

                                    </div>

                                </td>

                            </tr>
                        ))}

                        {visibleResults.length === 0 && (

                            <tr>

                                <td
                                    colSpan={8}
                                    className="empty-table"
                                >

                                    {
                                        incorrectResults.length === 0

                                            ? "No incorrect predictions recorded."

                                            : "No prediction errors match the selected filters."
                                    }

                                </td>

                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

            {/* PAGINATION CONTROLS */}

            <div className="pagination">

                <span className="muted">

                    {
                        filteredResults.length === 0
                            ? 0
                            : startIndex + 1
                    }

                    {"–"}

                    {
                        Math.min(
                            startIndex + PAGE_SIZE,
                            filteredResults.length
                        )
                    }

                    {" of "}

                    {filteredResults.length}

                    {" errors"}

                </span>

                <div className="pagination-controls">

                    <button
                        type="button"
                        className="secondary-button"
                        disabled={activePage <= 1}
                        onClick={() =>
                            setCurrentPage(activePage - 1)
                        }
                    >

                        <ChevronLeft size={16} />

                        Previous

                    </button>

                    <span>

                        Page {activePage} of {totalPages}

                    </span>

                    <button
                        type="button"
                        className="secondary-button"
                        disabled={activePage >= totalPages}
                        onClick={() =>
                            setCurrentPage(activePage + 1)
                        }
                    >

                        Next

                        <ChevronRight size={16} />

                    </button>

                </div>

            </div>

            {/* METHODOLOGY */}

            <div className="confidence-methodology">

                <h3>Prediction Error Methodology</h3>

                <p className="muted">

                    <strong>False positive:</strong>

                    {" "}A normal scenario incorrectly
                    classified as an attack.

                </p>

                <p className="muted">

                    <strong>False negative:</strong>

                    {" "}An attack scenario incorrectly
                    classified as normal.

                </p>

                <p className="muted">

                    <strong>False positive rate:</strong>

                    {" "}False positives divided by
                    all actual normal scenarios.

                </p>

                <p className="muted">

                    <strong>False negative rate:</strong>

                    {" "}False negatives divided by
                    all actual attack scenarios.

                </p>

                <p className="muted">

                    <strong>Severity estimation:</strong>

                    {" "}Predicted and expected severity
                    are compared using the ordered
                    levels low, medium, high, and critical.

                </p>

                <p className="muted">

                    <strong>High-confidence error:</strong>

                    {" "}An incorrect prediction with
                    self-reported confidence of at least 80%.

                </p>

                <p className="muted">

                    Error categories are not mutually
                    exclusive. Failed evaluations are
                    excluded from prediction error
                    calculations and reported separately.

                    Rates with unavailable denominators
                    are displayed as N/A.

                </p>

            </div>

        </section>
    );
}

export default PredictionErrors;
