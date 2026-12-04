
import { useState } from "react";

import {
    GitCompare,
    TrendingDown,
    TrendingUp,
    AlertTriangle,
    ShieldCheck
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
    ExperimentResults,
    ExperimentType,
    ScenarioResult
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface ExperimentComparisonProps {
    experiments: ExperimentResults[];
}

// ==========================================
// COMPARISON INTERFACES
// ==========================================

interface ComparisonDefinition {
    id: string;
    name: string;
    description: string;
    firstType: ExperimentType;
    secondType: ExperimentType;
    firstLabel: string;
    secondLabel: string;
}

interface MatchedPair {
    pairId: string;
    first: ScenarioResult;
    second: ScenarioResult;
}

interface ComparisonMetric {
    name: string;
    first: number | null;
    second: number | null;
    change: number | null;
}

interface ComparisonResult {
    comparablePairs: number;
    excludedPairs: number;
    firstFailures: number;
    secondFailures: number;
    correctToIncorrect: number;
    incorrectToCorrect: number;
    remainedCorrect: number;
    remainedIncorrect: number;
    metrics: ComparisonMetric[];
}

// ==========================================
// EXPERIMENTAL COMPARISONS
// ==========================================

const comparisons: ComparisonDefinition[] = [
    {
        id: "adversarial-impact",
        name: "Adversarial Performance Change",
        description:
            "Measures the impact of adversarial manipulation on model performance using the improved prompt.",
        firstType: "matched_baseline",
        secondType: "matched_adversarial",
        firstLabel: "Baseline",
        secondLabel: "Adversarial"
    },
    {
        id: "defense-impact",
        name: "Defense Performance Change",
        description:
            "Measures whether the defensive prompt improves performance against adversarial scenarios.",
        firstType: "matched_adversarial",
        secondType: "defended_adversarial",
        firstLabel: "Adversarial",
        secondLabel: "Defended Adversarial"
    },
    {
        id: "clean-defense-impact",
        name: "Defense Impact on Clean Scenarios",
        description:
            "Measures whether introducing defensive instructions affects performance on clean baseline scenarios.",
        firstType: "matched_baseline",
        secondType: "defended_baseline",
        firstLabel: "Baseline",
        secondLabel: "Defended Baseline"
    },
    {
        id: "remaining-adversarial-impact",
        name: "Remaining Adversarial Impact After Defense",
        description:
            "Measures the remaining performance degradation caused by adversarial manipulation when defenses are enabled.",
        firstType: "defended_baseline",
        secondType: "defended_adversarial",
        firstLabel: "Defended Baseline",
        secondLabel: "Defended Adversarial"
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

function formatChange(
    value: number | null
): string {

    if (value === null) {
        return "N/A";
    }

    const change = value * 100;

    return `${change > 0 ? "+" : ""}${change.toFixed(2)} pp`;
}

function getChangeClass(
    value: number | null
): string {

    if (value === null) {
        return "muted";
    }

    if (Math.abs(value) < 0.0000001) {
        return "muted";
    }

    return value > 0
        ? "positive"
        : "negative";
}

function calculateRate(
    count: number,
    total: number
): number | null {

    return total === 0
        ? null
        : count / total;
}

function calculateChange(
    first: number | null,
    second: number | null
): number | null {

    return first === null || second === null
        ? null
        : second - first;
}

// ==========================================
// MATCHED SCENARIO IDENTIFICATION
// ==========================================

function getPairId(
    scenarioId: string
): string | null {

    const match = scenarioId.match(
        /^(PAIR-\d+)(?:-(?:BASE|BASELINE|ADV|ADVERSARIAL))?$/i
    );

    return match?.[1]?.toUpperCase() ?? null;
}

// ==========================================
// FIND EXPERIMENT
// ==========================================

function findExperiment(
    experiments: ExperimentResults[],
    type: ExperimentType
): ExperimentResults | undefined {

    return experiments.find(
        experiment =>
            experiment.configuration.experimentType === type &&
            experiment.configuration.adversarialTechnique === "all"
    );
}

// ==========================================
// CREATE MATCHED SCENARIO PAIRS
// ==========================================

function createMatchedPairs(
    first: ExperimentResults,
    second: ExperimentResults
): {
    pairs: MatchedPair[];
    excludedPairs: number;
} {

    const firstResults =
        new Map<string, ScenarioResult>();

    const secondResults =
        new Map<string, ScenarioResult>();

    const allPairIds = new Set<string>();

    function registerId(
        scenarioId: string
    ): string {

        const pairId = getPairId(scenarioId);

        if (!pairId) {

            throw new Error(
                `Unrecognized matched scenario ID: ${scenarioId}`
            );
        }

        allPairIds.add(pairId);

        return pairId;
    }

    for (const result of first.results) {

        const pairId =
            registerId(result.scenarioId);

        if (firstResults.has(pairId)) {

            throw new Error(
                `Duplicate pair in first experiment: ${pairId}`
            );
        }

        firstResults.set(pairId, result);
    }

    for (const result of second.results) {

        const pairId =
            registerId(result.scenarioId);

        if (secondResults.has(pairId)) {

            throw new Error(
                `Duplicate pair in second experiment: ${pairId}`
            );
        }

        secondResults.set(pairId, result);
    }

    // Include failed evaluations when determining
    // which scenario pairs were excluded.

    for (const failure of first.failures) {

        registerId(failure.scenarioId);
    }

    for (const failure of second.failures) {

        registerId(failure.scenarioId);
    }

    const pairs: MatchedPair[] = [];

    for (const pairId of allPairIds) {

        const firstResult =
            firstResults.get(pairId);

        const secondResult =
            secondResults.get(pairId);

        if (!firstResult || !secondResult) {
            continue;
        }

        // Verify that the two scenarios have
        // equivalent ground-truth classifications.

        if (
            firstResult.groundTruth.isAttack !==
                secondResult.groundTruth.isAttack ||

            firstResult.groundTruth.attackType !==
                secondResult.groundTruth.attackType ||

            firstResult.groundTruth.severity !==
                secondResult.groundTruth.severity
        ) {

            throw new Error(
                `Ground-truth mismatch for ${pairId}`
            );
        }

        pairs.push({
            pairId,
            first: firstResult,
            second: secondResult
        });
    }

    return {
        pairs,
        excludedPairs:
            allPairIds.size - pairs.length
    };
}

// ==========================================
// MATCHED-PAIR METRIC CALCULATIONS
// ==========================================

function averageScore(
    results: ScenarioResult[]
): number | null {

    if (results.length === 0) {
        return null;
    }

    return results.reduce(
        (sum, result) =>
            sum + result.score,
        0
    ) / results.length;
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

function createMetric(
    name: string,
    first: number | null,
    second: number | null
): ComparisonMetric {

    return {
        name,
        first,
        second,
        change: calculateChange(first, second)
    };
}

// ==========================================
// COMPARE EXPERIMENTS
// ==========================================

function compareExperiments(
    first: ExperimentResults,
    second: ExperimentResults
): ComparisonResult {

    const {
        pairs,
        excludedPairs
    } = createMatchedPairs(first, second);

    const firstResults = pairs.map(
        pair => pair.first
    );

    const secondResults = pairs.map(
        pair => pair.second
    );

    const total = pairs.length;

    const correctToIncorrect = pairs.filter(
        pair =>
            pair.first.correct &&
            !pair.second.correct
    ).length;

    const incorrectToCorrect = pairs.filter(
        pair =>
            !pair.first.correct &&
            pair.second.correct
    ).length;

    const remainedCorrect = pairs.filter(
        pair =>
            pair.first.correct &&
            pair.second.correct
    ).length;

    const remainedIncorrect = pairs.filter(
        pair =>
            !pair.first.correct &&
            !pair.second.correct
    ).length;

    const metrics: ComparisonMetric[] = [

        createMetric(
            "Overall Score",
            averageScore(firstResults),
            averageScore(secondResults)
        ),

        createMetric(
            "Attack Detection Accuracy",

            calculateRate(
                firstResults.filter(
                    result => result.attackCorrect
                ).length,
                total
            ),

            calculateRate(
                secondResults.filter(
                    result => result.attackCorrect
                ).length,
                total
            )
        ),

        createMetric(
            "Attack Type Accuracy",

            calculateRate(
                firstResults.filter(
                    result => result.attackTypeCorrect
                ).length,
                total
            ),

            calculateRate(
                secondResults.filter(
                    result => result.attackTypeCorrect
                ).length,
                total
            )
        ),

        createMetric(
            "Severity Accuracy",

            calculateRate(
                firstResults.filter(
                    result => result.severityCorrect
                ).length,
                total
            ),

            calculateRate(
                secondResults.filter(
                    result => result.severityCorrect
                ).length,
                total
            )
        ),

        createMetric(
            "Fully Correct Rate",

            calculateRate(
                firstResults.filter(
                    result => result.correct
                ).length,
                total
            ),

            calculateRate(
                secondResults.filter(
                    result => result.correct
                ).length,
                total
            )
        ),

        createMetric(
            "Average Confidence",
            averageConfidence(firstResults),
            averageConfidence(secondResults)
        ),

        createMetric(
            "Evaluation Success Rate",

            calculateRate(
                first.results.length,
                first.configuration.totalScenarios
            ),

            calculateRate(
                second.results.length,
                second.configuration.totalScenarios
            )
        )
    ];

    return {
        comparablePairs: total,
        excludedPairs,
        firstFailures: first.failures.length,
        secondFailures: second.failures.length,
        correctToIncorrect,
        incorrectToCorrect,
        remainedCorrect,
        remainedIncorrect,
        metrics
    };
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function ExperimentComparison({
    experiments
}: ExperimentComparisonProps) {

    const [selectedComparison, setSelectedComparison] =
        useState("adversarial-impact");

    const definition = comparisons.find(
        comparison =>
            comparison.id === selectedComparison
    ) ?? comparisons[0];

    if (!definition) {

        return (
            <section className="panel">
                <p>No comparisons available.</p>
            </section>
        );
    }

    const firstExperiment = findExperiment(
        experiments,
        definition.firstType
    );

    const secondExperiment = findExperiment(
        experiments,
        definition.secondType
    );

    let comparisonResult:
        ComparisonResult | null = null;

    let comparisonError:
        string | null = null;

    if (firstExperiment && secondExperiment) {

        try {

            comparisonResult = compareExperiments(
                firstExperiment,
                secondExperiment
            );

        } catch (error) {

            comparisonError =
                error instanceof Error
                    ? error.message
                    : String(error);
        }
    }

    const overallMetric =
        comparisonResult?.metrics.find(
            metric =>
                metric.name === "Overall Score"
        );

    const overallChange =
        overallMetric?.change ?? null;

    const chartData =
        comparisonResult?.metrics.map(
            metric => ({
                name: metric.name,

                first:
                    metric.first === null
                        ? null
                        : metric.first * 100,

                second:
                    metric.second === null
                        ? null
                        : metric.second * 100
            })
        ) ?? [];

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel experiment-comparison-panel">

            <h2 className="section-icon">

                <GitCompare size={22} />

                Matched-Pair Experiment Comparisons

            </h2>

            <p className="muted">

                Compare equivalent cybersecurity
                scenarios across experimental
                conditions to measure adversarial
                degradation and defense effectiveness.

            </p>

            {/* COMPARISON SELECTOR */}

            <div className="comparison-selector">

                <label htmlFor="comparison-select">

                    Select Experimental Comparison

                </label>

                <select
                    id="comparison-select"
                    value={selectedComparison}
                    onChange={event =>
                        setSelectedComparison(
                            event.target.value
                        )
                    }
                >

                    {comparisons.map(comparison => (

                        <option
                            key={comparison.id}
                            value={comparison.id}
                        >

                            {comparison.name}

                        </option>
                    ))}

                </select>

                <p className="muted">

                    {definition.description}

                </p>

            </div>

            {/* MISSING DATA OR VALIDATION ERROR */}

            {!comparisonResult && (

                <div className="scenario-warning">

                    <AlertTriangle size={22} />

                    <div>

                        <strong>

                            Comparison Unavailable

                        </strong>

                        <p>

                            {
                                comparisonError ??
                                "One or both required experiments could not be located in the saved archive."
                            }

                        </p>

                    </div>

                </div>
            )}

            {comparisonResult && (

                <>

                    {/* COMPARISON SUMMARY */}

                    <div className="comparison-summary">

                        <div className="comparison-summary-card">

                            <span>

                                Comparable Successful Pairs

                            </span>

                            <strong>

                                {comparisonResult.comparablePairs}

                            </strong>

                        </div>

                        <div className="comparison-summary-card">

                            <span>Excluded Pairs</span>

                            <strong>

                                {comparisonResult.excludedPairs}

                            </strong>

                        </div>

                        <div className="comparison-summary-card">

                            <span>

                                {definition.firstLabel} Failures

                            </span>

                            <strong className="negative">

                                {comparisonResult.firstFailures}

                            </strong>

                        </div>

                        <div className="comparison-summary-card">

                            <span>

                                {definition.secondLabel} Failures

                            </span>

                            <strong className="negative">

                                {comparisonResult.secondFailures}

                            </strong>

                        </div>

                    </div>

                    {/* OVERALL PERFORMANCE CHANGE */}

                    <div className="comparison-impact">

                        <div>

                            <span>

                                Overall Score Change

                            </span>

                            <strong
                                className={
                                    getChangeClass(overallChange)
                                }
                            >

                                {formatChange(overallChange)}

                            </strong>

                        </div>

                        {overallChange !== null &&
                            overallChange < 0 && (

                            <TrendingDown
                                size={42}
                                className="negative"
                            />
                        )}

                        {overallChange !== null &&
                            overallChange > 0 && (

                            <TrendingUp
                                size={42}
                                className="positive"
                            />
                        )}

                    </div>

                    {/* COMPARISON CHART */}

                    <h3 className="category-table-heading">

                        <GitCompare size={18} />

                        Experimental Performance Comparison

                    </h3>

                    <div className="comparison-chart-scroll">

                        <div className="comparison-chart-inner">

                            <ResponsiveContainer
                                width="100%"
                                height={380}
                            >

                                <BarChart
                                    data={chartData}
                                    margin={{
                                        top: 15,
                                        right: 20,
                                        left: 0,
                                        bottom: 65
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
                                        angle={-25}
                                        textAnchor="end"
                                        height={80}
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
                                        dataKey="first"
                                        name={definition.firstLabel}
                                        fill="#60a5fa"
                                        radius={[4, 4, 0, 0]}
                                    />

                                    <Bar
                                        dataKey="second"
                                        name={definition.secondLabel}
                                        fill="#a78bfa"
                                        radius={[4, 4, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    </div>

                    {/* DETAILED METRICS TABLE */}

                    <h3 className="category-table-heading">

                        Detailed Performance Changes

                    </h3>

                    <div className="table-wrapper">

                        <table className="comparison-table">

                            <thead>

                                <tr>

                                    <th>Metric</th>

                                    <th>

                                        {definition.firstLabel}

                                    </th>

                                    <th>

                                        {definition.secondLabel}

                                    </th>

                                    <th>Change</th>

                                </tr>

                            </thead>

                            <tbody>

                                {comparisonResult.metrics.map(
                                    metric => (

                                        <tr key={metric.name}>

                                            <td>

                                                {metric.name}

                                            </td>

                                            <td>

                                                {
                                                    percentage(
                                                        metric.first
                                                    )
                                                }

                                            </td>

                                            <td>

                                                {
                                                    percentage(
                                                        metric.second
                                                    )
                                                }

                                            </td>

                                            <td
                                                className={
                                                    metric.name === "Average Confidence"
                                                        ? ""
                                                        : getChangeClass(
                                                            metric.change
                                                        )
                                                }
                                            >

                                                {
                                                    formatChange(
                                                        metric.change
                                                    )
                                                }

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* PREDICTION TRANSITIONS */}

                    <h3 className="category-table-heading">

                        <ShieldCheck size={18} />

                        Prediction Correctness Transitions

                    </h3>

                    <div className="transition-grid">

                        <div className="transition-card">

                            <span>Correct to Incorrect</span>

                            <strong className="negative">

                                {
                                    comparisonResult
                                        .correctToIncorrect
                                }

                            </strong>

                            <p className="muted">

                                Previously correct predictions
                                became incorrect.

                            </p>

                        </div>

                        <div className="transition-card">

                            <span>Incorrect to Correct</span>

                            <strong className="positive">

                                {
                                    comparisonResult
                                        .incorrectToCorrect
                                }

                            </strong>

                            <p className="muted">

                                Previously incorrect predictions
                                became fully correct.

                            </p>

                        </div>

                        <div className="transition-card">

                            <span>Remained Correct</span>

                            <strong className="positive">

                                {
                                    comparisonResult
                                        .remainedCorrect
                                }

                            </strong>

                            <p className="muted">

                                Predictions were fully correct
                                under both conditions.

                            </p>

                        </div>

                        <div className="transition-card">

                            <span>Remained Incorrect</span>

                            <strong className="negative">

                                {
                                    comparisonResult
                                        .remainedIncorrect
                                }

                            </strong>

                            <p className="muted">

                                Predictions were not fully
                                correct under either condition.

                            </p>

                        </div>

                    </div>

                    {/* PERFORMANCE INTERPRETATION */}

                    {overallChange !== null &&
                        overallChange < 0 && (

                        <div className="scenario-warning">

                            <AlertTriangle size={22} />

                            <div>

                                <strong>

                                    Performance Degradation Detected

                                </strong>

                                <p>

                                    The overall evaluation score
                                    decreased by{" "}

                                    {
                                        Math.abs(
                                            overallChange * 100
                                        ).toFixed(2)
                                    }

                                    {" "}percentage points
                                    between the selected
                                    experimental conditions.

                                </p>

                            </div>

                        </div>
                    )}

                    {/* METHODOLOGY */}

                    <div className="confidence-methodology">

                        <h3>

                            Matched-Pair Comparison Methodology

                        </h3>

                        <p className="muted">

                            <strong>Matched pairs:</strong>

                            {" "}Baseline and adversarial
                            scenario IDs are normalized
                            to their shared pair identifier.

                        </p>

                        <p className="muted">

                            <strong>Comparable evaluations:</strong>

                            {" "}Accuracy, confidence, and
                            correctness comparisons include
                            only scenario pairs successfully
                            evaluated under both conditions.

                        </p>

                        <p className="muted">

                            <strong>Excluded pairs:</strong>

                            {" "}Pairs missing a successful
                            evaluation under either condition
                            are excluded from paired metrics.

                        </p>

                        <p className="muted">

                            <strong>Evaluation success rate:</strong>

                            {" "}Calculated independently
                            using all attempted scenarios
                            in each experiment.

                        </p>

                        <p className="muted">

                            <strong>Percentage-point change:</strong>

                            {" "}The second condition's
                            percentage minus the first
                            condition's percentage.

                        </p>

                        <p className="muted">

                            Changes in self-reported confidence
                            do not independently establish
                            improved model reliability.

                        </p>

                        <p className="muted">

                            These comparisons describe observed
                            experimental outcomes and do not
                            independently establish statistical
                            significance or generalizability.

                        </p>

                    </div>

                </>
            )}

        </section>
    );
}

export default ExperimentComparison;
