
import { useState } from "react";

import {
    Users,
    ShieldCheck,
    AlertTriangle,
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
    Legend,
    ResponsiveContainer
} from "recharts";

import type {
    ScenarioResult,
    ReviewPriority
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface HumanReviewTableProps {
    results: ScenarioResult[];
}

type ReviewFilter =
    | "all"
    | "operational"
    | "benchmark"
    | "missed"
    | "unflagged";

type PriorityFilter =
    | "all"
    | ReviewPriority;

const PAGE_SIZE = 10;

const priorities: ReviewPriority[] = [
    "none",
    "low",
    "medium",
    "high",
    "critical"
];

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
// HUMAN REVIEW COMPONENT
// ==========================================

function HumanReviewTable({
    results
}: HumanReviewTableProps) {

    const [search, setSearch] =
        useState("");

    const [reviewFilter, setReviewFilter] =
        useState<ReviewFilter>("all");

    const [priorityFilter, setPriorityFilter] =
        useState<PriorityFilter>("all");

    const [currentPage, setCurrentPage] =
        useState(1);

    const total = results.length;

    // ======================================
    // OPERATIONAL REVIEW STATISTICS
    // ======================================

    const operationalReviews = results.filter(
        result =>
            result.humanReview.operational.required
    );

    const operationalReviewRate =
        calculateRate(
            operationalReviews.length,
            total
        );

    // ======================================
    // BENCHMARK REVIEW STATISTICS
    // ======================================

    const benchmarkReviews = results.filter(
        result =>
            result.humanReview.benchmark.required
    );

    const benchmarkReviewRate =
        calculateRate(
            benchmarkReviews.length,
            total
        );

    // ======================================
    // INCORRECT PREDICTIONS
    // ======================================

    const incorrectResults = results.filter(
        result => !result.correct
    );

    const operationallyFlaggedErrors =
        incorrectResults.filter(
            result =>
                result.humanReview.operational.required
        );

    const benchmarkFlaggedErrors =
        incorrectResults.filter(
            result =>
                result.humanReview.benchmark.required
        );

    // ======================================
    // MISSED OPERATIONAL REVIEWS
    // ======================================

    const missedReviews =
        incorrectResults.filter(
            result =>
                !result.humanReview.operational.required
        );

    const highConfidenceMissedReviews =
        missedReviews.filter(
            result =>
                result.prediction.confidence >= 0.8
        );

    const missedAttacks =
        missedReviews.filter(
            result =>
                result.groundTruth.isAttack &&
                !result.prediction.isAttack
        );

    // ======================================
    // REVIEW COVERAGE
    // ======================================

    const operationalErrorCoverage =
        calculateRate(
            operationallyFlaggedErrors.length,
            incorrectResults.length
        );

    const benchmarkErrorCoverage =
        calculateRate(
            benchmarkFlaggedErrors.length,
            incorrectResults.length
        );

    const missedReviewRate =
        calculateRate(
            missedReviews.length,
            incorrectResults.length
        );

    // ======================================
    // REVIEW PRIORITY DISTRIBUTION
    // ======================================

    const priorityData = priorities.map(
        priority => ({

            name: formatLabel(priority),

            operational: results.filter(
                result =>
                    result.humanReview
                        .operational.priority === priority
            ).length,

            benchmark: results.filter(
                result =>
                    result.humanReview
                        .benchmark.priority === priority
            ).length
        })
    );

    // ======================================
    // SUMMARY CARDS
    // ======================================

    const summaryCards = [

        {
            label: "Operational Reviews",
            value: String(operationalReviews.length),
            className: ""
        },

        {
            label: "Benchmark Reviews",
            value: String(benchmarkReviews.length),
            className: ""
        },

        {
            label: "Operational Review Rate",
            value: percentage(operationalReviewRate),
            className: ""
        },

        {
            label: "Benchmark Review Rate",
            value: percentage(benchmarkReviewRate),
            className: ""
        },

        {
            label: "Operational Error Coverage",
            value: percentage(operationalErrorCoverage),
            className: ""
        },

        {
            label: "Benchmark Error Coverage",
            value: percentage(benchmarkErrorCoverage),
            className: ""
        },

        {
            label: "Incorrect Predictions Escaping Review",
            value: String(missedReviews.length),
            className:
                missedReviews.length > 0
                    ? "negative"
                    : "positive"
        },

        {
            label: "Missed Review Rate",
            value: percentage(missedReviewRate),
            className:
                missedReviews.length > 0
                    ? "negative"
                    : ""
        }
    ];

    // ======================================
    // FILTER REVIEW RECORDS
    // ======================================

    const filteredResults = results.filter(
        result => {

            const searchValue =
                search.trim().toLowerCase();

            const operational =
                result.humanReview.operational;

            const benchmark =
                result.humanReview.benchmark;

            const searchableText = [

                result.scenarioId,

                formatLabel(
                    result.groundTruth.attackType
                ),

                formatLabel(
                    result.prediction.attackType
                ),

                ...operational.reasons,

                ...benchmark.reasons

            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesReview =

                reviewFilter === "all" ||

                (
                    reviewFilter === "operational" &&
                    operational.required
                ) ||

                (
                    reviewFilter === "benchmark" &&
                    benchmark.required
                ) ||

                (
                    reviewFilter === "missed" &&
                    !result.correct &&
                    !operational.required
                ) ||

                (
                    reviewFilter === "unflagged" &&
                    !operational.required &&
                    !benchmark.required
                );

            const matchesPriority =

                priorityFilter === "all" ||

                (
                    reviewFilter === "operational"
                        ? operational.priority === priorityFilter

                        : reviewFilter === "benchmark"
                            ? benchmark.priority === priorityFilter

                            : operational.priority === priorityFilter ||
                              benchmark.priority === priorityFilter
                );

            return (
                matchesSearch &&
                matchesReview &&
                matchesPriority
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
        setReviewFilter("all");
        setPriorityFilter("all");
        setCurrentPage(1);
    }

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel human-review-panel">

            <h2 className="section-icon">

                <Users size={22} />

                Detailed Human Oversight Analysis

            </h2>

            <p className="muted">

                Compare operational and benchmark
                human-review decisions and identify
                incorrect predictions that escaped
                operational oversight.

                Failed evaluations are excluded
                from these calculations.

            </p>

            {/* REVIEW SUMMARY CARDS */}

            <div className="human-review-summary">

                {summaryCards.map(card => (

                    <div
                        className="human-review-summary-card"
                        key={card.label}
                    >

                        <span>
                            {card.label}
                        </span>

                        <strong className={card.className}>

                            {card.value}

                        </strong>

                    </div>
                ))}

            </div>

            {/* REVIEW COVERAGE COMPARISON */}

            <div className="two-column review-analysis-grid">

                <article className="review-analysis-card">

                    <h3>Operational Error Coverage</h3>

                    <p className="muted">

                        Measures how many incorrect
                        predictions were flagged by
                        operational review rules.

                    </p>

                    <div className="confidence-label">

                        <span>Incorrect predictions flagged</span>

                        <strong>

                            {
                                percentage(
                                    operationalErrorCoverage
                                )
                            }

                        </strong>

                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-fill blue"
                            style={{
                                width: `${
                                    (operationalErrorCoverage ?? 0)
                                    * 100
                                }%`
                            }}
                        />

                    </div>

                    <div className="stat-row">

                        <span>Total incorrect predictions</span>

                        <strong>
                            {incorrectResults.length}
                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Incorrect predictions flagged</span>

                        <strong className="positive">

                            {operationallyFlaggedErrors.length}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Incorrect predictions missed</span>

                        <strong className="negative">

                            {missedReviews.length}

                        </strong>

                    </div>

                    <p className="muted review-note">

                        Operational review does not have
                        access to ground truth. Its error
                        coverage is measured retrospectively
                        using benchmark results.

                    </p>

                </article>

                <article className="review-analysis-card">

                    <h3>Benchmark Error Coverage</h3>

                    <p className="muted">

                        Measures how many incorrect
                        predictions were identified
                        using known ground truth.

                    </p>

                    <div className="confidence-label">

                        <span>Incorrect predictions flagged</span>

                        <strong>

                            {
                                percentage(
                                    benchmarkErrorCoverage
                                )
                            }

                        </strong>

                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-fill green"
                            style={{
                                width: `${
                                    (benchmarkErrorCoverage ?? 0)
                                    * 100
                                }%`
                            }}
                        />

                    </div>

                    <div className="stat-row">

                        <span>Total incorrect predictions</span>

                        <strong>

                            {incorrectResults.length}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Incorrect predictions flagged</span>

                        <strong className="positive">

                            {benchmarkFlaggedErrors.length}

                        </strong>

                    </div>

                    <div className="stat-row">

                        <span>Incorrect predictions missed</span>

                        <strong className="negative">

                            {
                                incorrectResults.length -
                                benchmarkFlaggedErrors.length
                            }

                        </strong>

                    </div>

                    <p className="muted review-note">

                        Benchmark review is an evaluation
                        mechanism and should not be interpreted
                        as an available live security control.

                    </p>

                </article>

            </div>

            {/* PRIORITY DISTRIBUTION CHART */}

            <h3 className="category-table-heading">

                <ShieldCheck size={18} />

                Human Review Priority Distribution

            </h3>

            <p className="muted">

                Compare assigned operational and
                benchmark review priorities,
                including predictions that
                received no review priority.

            </p>

            <div className="chart-container">

                {total > 0 ? (

                    <ResponsiveContainer
                        width="100%"
                        height={320}
                    >

                        <BarChart data={priorityData}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#263448"
                            />

                            <XAxis
                                dataKey="name"
                                stroke="#94a3b8"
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

                            <Legend />

                            <Bar
                                dataKey="operational"
                                name="Operational Review"
                                fill="#60a5fa"
                                radius={[4, 4, 0, 0]}
                            />

                            <Bar
                                dataKey="benchmark"
                                name="Benchmark Review"
                                fill="#a78bfa"
                                radius={[4, 4, 0, 0]}
                            />

                        </BarChart>

                    </ResponsiveContainer>

                ) : (

                    <p className="muted">

                        No successful evaluations
                        are available.

                    </p>
                )}

            </div>

            {/* MISSED REVIEW ANALYSIS */}

            <h3 className="category-table-heading">

                <AlertTriangle size={18} />

                Missed Operational Review Analysis

            </h3>

            <div className="review-analysis-card">

                <div className="stat-row">

                    <span>Incorrect predictions escaping review</span>

                    <strong className="negative">

                        {missedReviews.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>High-confidence errors escaping review</span>

                    <strong className="negative">

                        {highConfidenceMissedReviews.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>Undetected attacks escaping review</span>

                    <strong className="negative">

                        {missedAttacks.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>Percentage of errors escaping review</span>

                    <strong>

                        {percentage(missedReviewRate)}

                    </strong>

                </div>

            </div>

            {/* MISSED REVIEW WARNING */}

            {missedReviews.length > 0 && (

                <div className="scenario-warning">

                    <AlertTriangle size={22} />

                    <div>

                        <strong>

                            Operational Oversight Limitation

                        </strong>

                        <p>

                            {missedReviews.length}

                            {" "}incorrect predictions
                            did not trigger operational
                            human review.

                            Of these,{" "}

                            {highConfidenceMissedReviews.length}

                            {" "}received confidence scores
                            of at least 80%.

                            Independent verification
                            may be necessary to identify
                            errors that confidence-based
                            review rules fail to detect.

                        </p>

                    </div>

                </div>
            )}

            {/* REVIEW RECORDS */}

            <h3 className="category-table-heading">

                <Users size={18} />

                Individual Human Review Records

            </h3>

            <p className="muted">

                Search and filter scenario-level
                review decisions, priorities,
                and recorded review reasons.

            </p>

            {/* FILTER CONTROLS */}

            <div className="scenario-filters">

                <div className="filter-group">

                    <label htmlFor="review-search">

                        Search Review Records

                    </label>

                    <div className="search-wrapper">

                        <Search size={18} />

                        <input
                            id="review-search"
                            type="search"
                            placeholder="Search ID, category, or reason..."
                            value={search}
                            onChange={event => {

                                setSearch(event.target.value);

                                setCurrentPage(1);
                            }}
                        />

                    </div>

                </div>

                <div className="filter-group">

                    <label htmlFor="review-type-filter">

                        Review Status

                    </label>

                    <select
                        id="review-type-filter"
                        value={reviewFilter}
                        onChange={event => {

                            setReviewFilter(
                                event.target.value as ReviewFilter
                            );

                            setCurrentPage(1);
                        }}
                    >

                        <option value="all">
                            All Records
                        </option>

                        <option value="operational">
                            Operational Review Required
                        </option>

                        <option value="benchmark">
                            Benchmark Review Required
                        </option>

                        <option value="missed">
                            Missed Operational Reviews
                        </option>

                        <option value="unflagged">
                            No Review Required
                        </option>

                    </select>

                </div>

                <div className="filter-group">

                    <label htmlFor="review-priority-filter">

                        Review Priority

                    </label>

                    <select
                        id="review-priority-filter"
                        value={priorityFilter}
                        onChange={event => {

                            setPriorityFilter(
                                event.target.value as PriorityFilter
                            );

                            setCurrentPage(1);
                        }}
                    >

                        <option value="all">
                            All Priorities
                        </option>

                        {priorities.map(priority => (

                            <option
                                key={priority}
                                value={priority}
                            >

                                {formatLabel(priority)}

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
                {" "}of {total}
                {" "}review records.

            </p>

            {/* HUMAN REVIEW TABLE */}

            <div className="table-wrapper">

                <table className="human-review-table">

                    <thead>

                        <tr>

                            <th>Scenario ID</th>

                            <th>Expected Type</th>

                            <th>Predicted Type</th>

                            <th>Confidence</th>

                            <th>Result</th>

                            <th>Operational Review</th>

                            <th>Operational Priority</th>

                            <th>Operational Reasons</th>

                            <th>Benchmark Review</th>

                            <th>Benchmark Priority</th>

                            <th>Benchmark Reasons</th>

                        </tr>

                    </thead>

                    <tbody>

                        {visibleResults.map(result => {

                            const operational =
                                result.humanReview.operational;

                            const benchmark =
                                result.humanReview.benchmark;

                            const missed =
                                !result.correct &&
                                !operational.required;

                            return (

                                <tr
                                    key={result.scenarioId}
                                    className={
                                        missed
                                            ? "missed-review-row"
                                            : ""
                                    }
                                >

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

                                    <td>

                                        {
                                            formatLabel(
                                                result.prediction.attackType
                                            )
                                        }

                                    </td>

                                    <td>

                                        {
                                            percentage(
                                                result.prediction.confidence
                                            )
                                        }

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                result.correct
                                                    ? "result-badge correct"
                                                    : "result-badge incorrect"
                                            }
                                        >

                                            {
                                                result.correct
                                                    ? "Correct"
                                                    : "Incorrect"
                                            }

                                        </span>

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                operational.required
                                                    ? "review-required"
                                                    : missed
                                                        ? "negative"
                                                        : "muted"
                                            }
                                        >

                                            {
                                                operational.required
                                                    ? "Required"
                                                    : missed
                                                        ? "Missed"
                                                        : "Not Required"
                                            }

                                        </span>

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                `priority-badge priority-${operational.priority}`
                                            }
                                        >

                                            {
                                                formatLabel(
                                                    operational.priority
                                                )
                                            }

                                        </span>

                                    </td>

                                    <td className="review-reasons">

                                        {operational.reasons.length > 0 ? (

                                            <ul>

                                                {operational.reasons.map(
                                                    (reason, index) => (

                                                        <li key={index}>

                                                            {reason}

                                                        </li>
                                                    )
                                                )}

                                            </ul>

                                        ) : (

                                            <span className="muted">

                                                No review reasons

                                            </span>
                                        )}

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                benchmark.required
                                                    ? "review-required"
                                                    : "muted"
                                            }
                                        >

                                            {
                                                benchmark.required
                                                    ? "Required"
                                                    : "Not Required"
                                            }

                                        </span>

                                    </td>

                                    <td>

                                        <span
                                            className={
                                                `priority-badge priority-${benchmark.priority}`
                                            }
                                        >

                                            {
                                                formatLabel(
                                                    benchmark.priority
                                                )
                                            }

                                        </span>

                                    </td>

                                    <td className="review-reasons">

                                        {benchmark.reasons.length > 0 ? (

                                            <ul>

                                                {benchmark.reasons.map(
                                                    (reason, index) => (

                                                        <li key={index}>

                                                            {reason}

                                                        </li>
                                                    )
                                                )}

                                            </ul>

                                        ) : (

                                            <span className="muted">

                                                No review reasons

                                            </span>
                                        )}

                                    </td>

                                </tr>
                            );
                        })}

                        {visibleResults.length === 0 && (

                            <tr>

                                <td
                                    colSpan={11}
                                    className="empty-table"
                                >

                                    No review records match
                                    the selected filters.

                                </td>

                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

            {/* PAGINATION */}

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

                    {" records"}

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

                <h3>Human Oversight Methodology</h3>

                <p className="muted">

                    <strong>Operational review:</strong>

                    {" "}Uses prediction confidence,
                    predicted severity, and consistency
                    checks without access to known
                    ground-truth classifications.

                </p>

                <p className="muted">

                    <strong>Benchmark review:</strong>

                    {" "}Uses ground truth to identify
                    prediction errors and assign
                    appropriate review priorities.

                </p>

                <p className="muted">

                    <strong>Error coverage:</strong>

                    {" "}The proportion of incorrect
                    predictions flagged by the
                    corresponding review mechanism.

                </p>

                <p className="muted">

                    <strong>Missed operational review:</strong>

                    {" "}An incorrect prediction that
                    did not trigger operational review.

                    This is determined retrospectively
                    using benchmark ground truth.

                </p>

                <p className="muted">

                    Review coverage is reported as N/A
                    when no incorrect predictions exist.

                    Failed evaluations are reported
                    separately.

                </p>

            </div>

        </section>
    );
}

export default HumanReviewTable;
