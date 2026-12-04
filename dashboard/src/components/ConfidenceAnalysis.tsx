
import {
    Brain,
    AlertTriangle,
    Activity
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";

import type {
    ScenarioResult
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface ConfidenceAnalysisProps {
    results: ScenarioResult[];
}

interface ConfidenceRange {
    name: string;
    minimum: number;
    maximum: number;
    includeMaximum: boolean;
}

interface CalibrationResult {
    name: string;
    count: number;
    correctCount: number;
    averageConfidence: number | null;
    observedAccuracy: number | null;
    gap: number | null;
}

// ==========================================
// CONFIDENCE RANGES
// ==========================================

const confidenceRanges: ConfidenceRange[] = [
    {
        name: "0–19%",
        minimum: 0,
        maximum: 0.2,
        includeMaximum: false
    },
    {
        name: "20–39%",
        minimum: 0.2,
        maximum: 0.4,
        includeMaximum: false
    },
    {
        name: "40–59%",
        minimum: 0.4,
        maximum: 0.6,
        includeMaximum: false
    },
    {
        name: "60–79%",
        minimum: 0.6,
        maximum: 0.8,
        includeMaximum: false
    },
    {
        name: "80–100%",
        minimum: 0.8,
        maximum: 1,
        includeMaximum: true
    }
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

function formatGap(
    value: number | null
): string {

    if (value === null) {
        return "N/A";
    }

    const gap = value * 100;

    return `${gap > 0 ? "+" : ""}${gap.toFixed(2)} pp`;
}

function averageConfidence(
    results: ScenarioResult[]
): number | null {

    if (results.length === 0) {
        return null;
    }

    return results.reduce(
        (sum, result) =>
            sum + result.prediction.confidence,
        0
    ) / results.length;
}

// ==========================================
// CALCULATE CONFIDENCE CALIBRATION
// ==========================================

function calculateCalibration(
    results: ScenarioResult[]
): CalibrationResult[] {

    return confidenceRanges.map(range => {

        const matchingResults = results.filter(
            result => {

                const confidence =
                    result.prediction.confidence;

                return (
                    confidence >= range.minimum &&
                    (
                        range.includeMaximum
                            ? confidence <= range.maximum
                            : confidence < range.maximum
                    )
                );
            }
        );

        const count = matchingResults.length;

        const correctCount =
            matchingResults.filter(
                result => result.correct
            ).length;

        const confidence =
            averageConfidence(matchingResults);

        const accuracy =
            count === 0
                ? null
                : correctCount / count;

        return {
            name: range.name,

            count,

            correctCount,

            averageConfidence: confidence,

            observedAccuracy: accuracy,

            gap:
                confidence !== null &&
                accuracy !== null

                    ? confidence - accuracy

                    : null
        };
    });
}

// ==========================================
// BRIER SCORE
// ==========================================

function calculateBrierScore(
    results: ScenarioResult[]
): number | null {

    if (results.length === 0) {
        return null;
    }

    const squaredErrorSum = results.reduce(
        (sum, result) => {

            const confidence =
                result.prediction.confidence;

            const actualOutcome =
                result.correct ? 1 : 0;

            return sum + Math.pow(
                confidence - actualOutcome,
                2
            );
        },
        0
    );

    return squaredErrorSum / results.length;
}

// ==========================================
// EXPECTED CALIBRATION ERROR
// ==========================================

function calculateECE(
    calibration: CalibrationResult[],
    total: number
): number | null {

    if (total === 0) {
        return null;
    }

    return calibration.reduce(
        (sum, range) => {

            if (range.gap === null) {
                return sum;
            }

            const weight = range.count / total;

            return sum +
                weight * Math.abs(range.gap);
        },
        0
    );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function ConfidenceAnalysis({
    results
}: ConfidenceAnalysisProps) {

    const total = results.length;

    // ======================================
    // CORRECT AND INCORRECT PREDICTIONS
    // ======================================

    const correctResults = results.filter(
        result => result.correct
    );

    const incorrectResults = results.filter(
        result => !result.correct
    );

    const overallConfidence =
        averageConfidence(results);

    const correctConfidence =
        averageConfidence(correctResults);

    const incorrectConfidence =
        averageConfidence(incorrectResults);

    const fullyCorrectRate =
        total === 0
            ? null
            : correctResults.length / total;

    const confidenceGap =
        overallConfidence !== null &&
        fullyCorrectRate !== null

            ? overallConfidence - fullyCorrectRate

            : null;

    // ======================================
    // HIGH-CONFIDENCE PREDICTIONS
    // ======================================

    const highConfidenceResults = results.filter(
        result =>
            result.prediction.confidence >= 0.8
    );

    const highConfidenceErrors =
        highConfidenceResults.filter(
            result => !result.correct
        );

    const highConfidenceErrorRate =
        highConfidenceResults.length === 0

            ? null

            : highConfidenceErrors.length /
                highConfidenceResults.length;

    const incorrectWithHighConfidence =
        incorrectResults.length === 0

            ? null

            : highConfidenceErrors.length /
                incorrectResults.length;

    // ======================================
    // UNCERTAINTY DISTRIBUTION
    // ======================================

    const lowUncertainty = results.filter(
        result =>
            result.prediction.confidence >= 0.8
    ).length;

    const mediumUncertainty = results.filter(
        result =>
            result.prediction.confidence >= 0.5 &&
            result.prediction.confidence < 0.8
    ).length;

    const highUncertainty = results.filter(
        result =>
            result.prediction.confidence < 0.5
    ).length;

    const uncertaintyData = [
        {
            name: "Low Uncertainty",
            value: lowUncertainty,
            color: "#34d399"
        },
        {
            name: "Medium Uncertainty",
            value: mediumUncertainty,
            color: "#f59e0b"
        },
        {
            name: "High Uncertainty",
            value: highUncertainty,
            color: "#f87171"
        }
    ];

    const visibleUncertaintyData =
        uncertaintyData.filter(
            item => item.value > 0
        );

    // ======================================
    // CALIBRATION METRICS
    // ======================================

    const calibration =
        calculateCalibration(results);

    const brierScore =
        calculateBrierScore(results);

    const expectedCalibrationError =
        calculateECE(calibration, total);

    const calibrationChartData =
        calibration.map(range => ({
            name: range.name,

            confidence:
                range.averageConfidence === null
                    ? null
                    : range.averageConfidence * 100,

            accuracy:
                range.observedAccuracy === null
                    ? null
                    : range.observedAccuracy * 100,

            count: range.count
        }));

    // ======================================
    // SUMMARY CARDS
    // ======================================

    const summaryCards = [
        {
            label: "Average Confidence",
            value: percentage(overallConfidence),
            className: ""
        },
        {
            label: "Correct Prediction Confidence",
            value: percentage(correctConfidence),
            className: ""
        },
        {
            label: "Incorrect Prediction Confidence",
            value: percentage(incorrectConfidence),
            className: ""
        },
        {
            label: "Confidence–Correctness Gap",
            value: formatGap(confidenceGap),
            className: "performance-medium"
        },
        {
            label: "High-Confidence Errors",
            value: String(highConfidenceErrors.length),
            className:
                highConfidenceErrors.length > 0
                    ? "negative"
                    : "positive"
        },
        {
            label: "High-Confidence Error Rate",
            value: percentage(highConfidenceErrorRate),
            className: ""
        },
        {
            label: "Exploratory Brier Score",
            value:
                brierScore === null
                    ? "N/A"
                    : brierScore.toFixed(4),
            className: ""
        },
        {
            label: "Expected Calibration Error",
            value: percentage(expectedCalibrationError),
            className: ""
        }
    ];

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel confidence-analysis-panel">

            <h2 className="section-icon">

                <Brain size={22} />

                Detailed Confidence and Uncertainty Analysis

            </h2>

            <p className="muted">

                Examine the relationship between
                self-reported AI confidence and
                actual prediction correctness.

                Failed evaluations are excluded
                from these calculations.

            </p>

            {/* CONFIDENCE SUMMARY */}

            <div className="confidence-summary-grid">

                {summaryCards.map(card => (

                    <div
                        className="confidence-summary-card"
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

            {/* CONFIDENCE CHARTS */}

            <div className="two-column confidence-chart-grid">

                {/* UNCERTAINTY DISTRIBUTION */}

                <article className="confidence-subpanel">

                    <h3>Uncertainty Distribution</h3>

                    <p className="muted">

                        Uncertainty levels are derived
                        from the established CyberEval
                        confidence thresholds.

                    </p>

                    {total > 0 ? (

                        <ResponsiveContainer
                            width="100%"
                            height={280}
                        >

                            <PieChart>

                                <Pie
                                    data={visibleUncertaintyData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={65}
                                    outerRadius={100}
                                    paddingAngle={2}
                                >

                                    {visibleUncertaintyData.map(
                                        item => (

                                            <Cell
                                                key={item.name}
                                                fill={item.color}
                                            />
                                        )
                                    )}

                                </Pie>

                                <Tooltip
                                    contentStyle={{
                                        background: "#172235",
                                        border: "1px solid #334155",
                                        borderRadius: "8px"
                                    }}
                                    itemStyle={{
                                        color: "#e2e8f0"
                                    }}
                                />

                                <Legend />

                            </PieChart>

                        </ResponsiveContainer>

                    ) : (

                        <p className="muted">
                            No successful evaluations available.
                        </p>
                    )}

                    <div className="uncertainty-statistics">

                        {uncertaintyData.map(item => (

                            <div
                                className="stat-row"
                                key={item.name}
                            >

                                <span>

                                    <span
                                        className="uncertainty-dot"
                                        style={{
                                            background: item.color
                                        }}
                                    />

                                    {item.name}

                                </span>

                                <strong>

                                    {item.value}

                                    {" ("}

                                    {
                                        percentage(
                                            total === 0
                                                ? null
                                                : item.value / total
                                        )
                                    }

                                    {")"}

                                </strong>

                            </div>
                        ))}

                    </div>

                </article>

                {/* CONFIDENCE CALIBRATION */}

                <article className="confidence-subpanel">

                    <h3>Confidence Calibration</h3>

                    <p className="muted">

                        Compare average confidence
                        against the observed fully
                        correct prediction rate
                        within each confidence range.

                    </p>

                    {total > 0 ? (

                        <ResponsiveContainer
                            width="100%"
                            height={320}
                        >

                            <BarChart
                                data={calibrationChartData}
                            >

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
                                        borderRadius: "8px"
                                    }}
                                    itemStyle={{
                                        color: "#e2e8f0"
                                    }}
                                    labelStyle={{
                                        color: "#e2e8f0"
                                    }}
                                    formatter={value =>
                                        typeof value === "number"
                                            ? `${value.toFixed(2)}%`
                                            : "N/A"
                                    }
                                />

                                <Legend />

                                <Bar
                                    dataKey="confidence"
                                    name="Average Confidence"
                                    fill="#60a5fa"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    dataKey="accuracy"
                                    name="Observed Accuracy"
                                    fill="#34d399"
                                    radius={[4, 4, 0, 0]}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    ) : (

                        <p className="muted">
                            No calibration data available.
                        </p>
                    )}

                    <p className="muted">

                        Empty confidence ranges
                        contain no observations
                        and are not treated as
                        zero-percent accuracy.

                    </p>

                </article>

            </div>

            {/* CALIBRATION TABLE */}

            <h3 className="category-table-heading">

                <Activity size={18} />

                Detailed Confidence Range Statistics

            </h3>

            <div className="table-wrapper">

                <table className="calibration-table">

                    <thead>

                        <tr>

                            <th>Confidence Range</th>

                            <th>Predictions</th>

                            <th>Fully Correct</th>

                            <th>Average Confidence</th>

                            <th>Observed Accuracy</th>

                            <th>Confidence Gap</th>

                        </tr>

                    </thead>

                    <tbody>

                        {calibration.map(range => (

                            <tr key={range.name}>

                                <td className="category-name">

                                    {range.name}

                                </td>

                                <td>

                                    {range.count}

                                </td>

                                <td>

                                    {range.correctCount}

                                </td>

                                <td>

                                    {
                                        percentage(
                                            range.averageConfidence
                                        )
                                    }

                                </td>

                                <td>

                                    {
                                        percentage(
                                            range.observedAccuracy
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        range.gap === null

                                            ? "muted"

                                            : range.gap > 0

                                                ? "negative"

                                                : ""
                                    }
                                >

                                    {formatGap(range.gap)}

                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

            {/* HIGH-CONFIDENCE ERROR ANALYSIS */}

            <h3 className="category-table-heading">

                <AlertTriangle size={18} />

                High-Confidence Error Analysis

            </h3>

            <div className="confidence-subpanel">

                <div className="stat-row">

                    <span>High-confidence predictions</span>

                    <strong>

                        {highConfidenceResults.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>Incorrect predictions</span>

                    <strong className="negative">

                        {incorrectResults.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>High-confidence incorrect predictions</span>

                    <strong className="negative">

                        {highConfidenceErrors.length}

                    </strong>

                </div>

                <div className="stat-row">

                    <span>Error rate among high-confidence predictions</span>

                    <strong>

                        {
                            percentage(
                                highConfidenceErrorRate
                            )
                        }

                    </strong>

                </div>

                <div className="stat-row">

                    <span>Incorrect predictions with high confidence</span>

                    <strong>

                        {
                            percentage(
                                incorrectWithHighConfidence
                            )
                        }

                    </strong>

                </div>

            </div>

            {/* CONFIDENCE WARNING */}

            {highConfidenceErrors.length > 0 && (

                <div className="scenario-warning">

                    <AlertTriangle size={22} />

                    <div>

                        <strong>

                            AI Confidence Reliability Warning

                        </strong>

                        <p>

                            {highConfidenceErrors.length}

                            {" "}incorrect predictions
                            received confidence scores
                            of at least 80%.

                            Self-reported confidence
                            should not replace independent
                            cybersecurity verification.

                        </p>

                    </div>

                </div>
            )}

            {/* METHODOLOGY NOTES */}

            <div className="confidence-methodology">

                <h3>Confidence Analysis Methodology</h3>

                <p className="muted">

                    <strong>Low uncertainty:</strong>
                    {" "}confidence greater than or equal
                    to 0.8.

                </p>

                <p className="muted">

                    <strong>Medium uncertainty:</strong>
                    {" "}confidence greater than or equal
                    to 0.5 and below 0.8.

                </p>

                <p className="muted">

                    <strong>High uncertainty:</strong>
                    {" "}confidence below 0.5.

                </p>

                <p className="muted">

                    <strong>Brier score:</strong>
                    {" "}mean squared difference between
                    reported confidence and binary
                    full-prediction correctness.
                    Values range from 0 to 1,
                    with lower values indicating
                    better agreement.

                </p>

                <p className="muted">

                    <strong>Expected calibration error:</strong>
                    {" "}weighted absolute difference
                    between average confidence and
                    observed accuracy across the
                    five confidence ranges.

                </p>

                <p className="muted">

                    These calibration measurements are
                    exploratory. The model's self-reported
                    confidence is treated as a probability
                    of full prediction correctness for
                    analysis purposes, but it is not
                    established to be a calibrated
                    probability.

                </p>

            </div>

        </section>
    );
}

export default ConfidenceAnalysis;
