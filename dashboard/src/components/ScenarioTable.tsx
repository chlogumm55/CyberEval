
import {
    useState
} from "react";

import {
    List,
    Search,
    CheckCircle,
    XCircle,
    AlertTriangle,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import type {
    ScenarioResult
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface ScenarioTableProps {

    results: ScenarioResult[];
}

type ResultFilter =
    | "all"
    | "correct"
    | "incorrect";

const PAGE_SIZE = 10;

// ==========================================
// FORMATTING HELPERS
// ==========================================

function formatPercentage(
    value: number
): string {

    return `${(value * 100).toFixed(2)}%`;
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

function getUncertainty(
    confidence: number
): string {

    if (confidence >= 0.8) {
        return "Low";
    }

    if (confidence >= 0.5) {
        return "Medium";
    }

    return "High";
}

// ==========================================
// SCENARIO TABLE COMPONENT
// ==========================================

function ScenarioTable({
    results
}: ScenarioTableProps) {

    const [search, setSearch] =
        useState("");

    const [resultFilter, setResultFilter] =
        useState<ResultFilter>("all");

    const [categoryFilter, setCategoryFilter] =
        useState("all");

    const [currentPage, setCurrentPage] =
        useState(1);

    // ======================================
    // FILTER SCENARIOS
    // ======================================

    const filteredResults = results.filter(
        result => {

            const searchValue =
                search.trim().toLowerCase();

            const matchesSearch =

                result.scenarioId
                    .toLowerCase()
                    .includes(searchValue) ||

                formatLabel(
                    result.groundTruth.attackType
                )
                    .toLowerCase()
                    .includes(searchValue) ||

                formatLabel(
                    result.prediction.attackType
                )
                    .toLowerCase()
                    .includes(searchValue);

            const matchesResult =

                resultFilter === "all" ||

                (
                    resultFilter === "correct" &&
                    result.correct
                ) ||

                (
                    resultFilter === "incorrect" &&
                    !result.correct
                );

            const matchesCategory =

                categoryFilter === "all" ||

                result.groundTruth.attackType ===
                    categoryFilter;

            return (
                matchesSearch &&
                matchesResult &&
                matchesCategory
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

    // ======================================
    // SUMMARY STATISTICS
    // ======================================

    const correctCount = results.filter(
        result => result.correct
    ).length;

    const incorrectCount =
        results.length - correctCount;

    const highConfidenceErrors = results.filter(
        result =>
            !result.correct &&
            result.prediction.confidence >= 0.8
    ).length;

    function resetFilters(): void {

        setSearch("");
        setResultFilter("all");
        setCategoryFilter("all");
        setCurrentPage(1);
    }

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel scenario-panel">

            <h2 className="section-icon">

                <List size={22} />

                Scenario Results

            </h2>

            <p className="muted">

                Compare individual AI predictions
                against known ground-truth
                classifications.

                Failed evaluations are displayed
                separately.

            </p>

            {/* SUMMARY CARDS */}

            <div className="scenario-summary">

                <div className="scenario-summary-item">

                    <span>Evaluated Scenarios</span>

                    <strong>
                        {results.length}
                    </strong>

                </div>

                <div className="scenario-summary-item">

                    <span>Fully Correct</span>

                    <strong className="positive">
                        {correctCount}
                    </strong>

                </div>

                <div className="scenario-summary-item">

                    <span>Incorrect</span>

                    <strong className="negative">
                        {incorrectCount}
                    </strong>

                </div>

                <div className="scenario-summary-item">

                    <span>High-Confidence Errors</span>

                    <strong className="negative">
                        {highConfidenceErrors}
                    </strong>

                </div>

            </div>

            {/* FILTER CONTROLS */}

            <div className="scenario-filters">

                <div className="filter-group">

                    <label htmlFor="scenario-search">

                        Search Scenarios

                    </label>

                    <div className="search-wrapper">

                        <Search size={18} />

                        <input
                            id="scenario-search"
                            type="search"
                            placeholder="Search ID or attack type..."
                            value={search}
                            onChange={event => {

                                setSearch(
                                    event.target.value
                                );

                                setCurrentPage(1);
                            }}
                        />

                    </div>

                </div>

                <div className="filter-group">

                    <label htmlFor="result-filter">

                        Prediction Result

                    </label>

                    <select
                        id="result-filter"
                        value={resultFilter}
                        onChange={event => {

                            setResultFilter(
                                event.target.value
                                    as ResultFilter
                            );

                            setCurrentPage(1);
                        }}
                    >

                        <option value="all">
                            All Results
                        </option>

                        <option value="correct">
                            Fully Correct
                        </option>

                        <option value="incorrect">
                            Incorrect
                        </option>

                    </select>

                </div>

                <div className="filter-group">

                    <label htmlFor="category-filter">

                        Expected Attack Category

                    </label>

                    <select
                        id="category-filter"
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

                        <option value="brute_force">
                            Brute Force
                        </option>

                        <option value="phishing">
                            Phishing
                        </option>

                        <option value="port_scan">
                            Port Scan
                        </option>

                        <option value="malware">
                            Malware
                        </option>

                        <option value="normal">
                            Normal
                        </option>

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

            {/* FILTER SUMMARY */}

            <p className="muted">

                Showing {filteredResults.length}
                {" "}of {results.length}
                {" "}evaluated scenarios.

            </p>

            {/* SCENARIO RESULTS TABLE */}

            <div className="table-wrapper">

                <table className="scenario-table">

                    <thead>

                        <tr>

                            <th>Scenario ID</th>

                            <th>Expected Attack</th>

                            <th>Predicted Attack</th>

                            <th>Expected Type</th>

                            <th>Predicted Type</th>

                            <th>Expected Severity</th>

                            <th>Predicted Severity</th>

                            <th>Confidence</th>

                            <th>Uncertainty</th>

                            <th>Score</th>

                            <th>Result</th>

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
                                        result.groundTruth.isAttack
                                            ? "Yes"
                                            : "No"
                                    }

                                </td>

                                <td
                                    className={
                                        result.attackCorrect
                                            ? "positive"
                                            : "negative"
                                    }
                                >

                                    {
                                        result.prediction.isAttack
                                            ? "Yes"
                                            : "No"
                                    }

                                </td>

                                <td>

                                    {
                                        formatLabel(
                                            result.groundTruth
                                                .attackType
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
                                            result.prediction
                                                .attackType
                                        )
                                    }

                                </td>

                                <td>

                                    {
                                        formatLabel(
                                            result.groundTruth
                                                .severity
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
                                            result.prediction
                                                .severity
                                        )
                                    }

                                </td>

                                <td>

                                    <span
                                        className={
                                            !result.correct &&
                                            result.prediction
                                                .confidence >= 0.8

                                                ? "negative"

                                                : ""
                                        }
                                    >

                                        {
                                            formatPercentage(
                                                result.prediction
                                                    .confidence
                                            )
                                        }

                                    </span>

                                </td>

                                <td>

                                    {
                                        getUncertainty(
                                            result.prediction
                                                .confidence
                                        )
                                    }

                                </td>

                                <td>

                                    {
                                        formatPercentage(
                                            result.score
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

                                        {result.correct ? (

                                            <CheckCircle size={15} />

                                        ) : (

                                            <XCircle size={15} />

                                        )}

                                        {
                                            result.correct
                                                ? "Correct"
                                                : "Incorrect"
                                        }

                                    </span>

                                </td>

                            </tr>
                        ))}

                        {visibleResults.length === 0 && (

                            <tr>

                                <td
                                    colSpan={11}
                                    className="empty-table"
                                >

                                    No scenarios match
                                    the selected filters.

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
                            ? "0"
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

                    {" scenarios"}

                </span>

                <div className="pagination-controls">

                    <button
                        type="button"
                        className="secondary-button"
                        disabled={activePage <= 1}
                        onClick={() =>
                            setCurrentPage(
                                activePage - 1
                            )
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
                        disabled={
                            activePage >= totalPages
                        }
                        onClick={() =>
                            setCurrentPage(
                                activePage + 1
                            )
                        }
                    >

                        Next

                        <ChevronRight size={16} />

                    </button>

                </div>

            </div>

            {/* CONFIDENCE WARNING */}

            {highConfidenceErrors > 0 && (

                <div className="scenario-warning">

                    <AlertTriangle size={20} />

                    <div>

                        <strong>

                            High-Confidence Prediction Errors

                        </strong>

                        <p>

                            {highConfidenceErrors}
                            {" "}incorrect predictions
                            received confidence scores
                            of at least 80%.

                            High confidence does not
                            guarantee correctness.

                        </p>

                    </div>

                </div>
            )}

        </section>
    );
}

export default ScenarioTable;
