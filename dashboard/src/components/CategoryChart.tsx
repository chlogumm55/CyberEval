
import { useState } from "react";

import {
    BarChart3,
    Target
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
    AttackType,
    ScenarioResult
} from "../types/results";

// ==========================================
// COMPONENT PROPERTIES
// ==========================================

interface CategoryChartProps {
    results: ScenarioResult[];
}

type MetricFilter =
    | "all"
    | "detection"
    | "classification"
    | "severity"
    | "fullyCorrect";

// ==========================================
// CATEGORY METRICS INTERFACE
// ==========================================

interface CategoryMetrics {

    category: AttackType;

    name: string;

    evaluated: number;

    correctCount: number;

    detection: number | null;

    classification: number | null;

    severity: number | null;

    fullyCorrect: number | null;

    averageConfidence: number | null;

    highConfidenceErrors: number;
}

// ==========================================
// ATTACK CATEGORIES
// ==========================================

const categories: {
    type: AttackType;
    name: string;
}[] = [

    {
        type: "brute_force",
        name: "Brute Force"
    },

    {
        type: "phishing",
        name: "Phishing"
    },

    {
        type: "port_scan",
        name: "Port Scan"
    },

    {
        type: "malware",
        name: "Malware"
    },

    {
        type: "normal",
        name: "Normal"
    }
];

// ==========================================
// FORMATTING HELPERS
// ==========================================

function calculatePercentage(
    correct: number,
    total: number
): number | null {

    if (total === 0) {
        return null;
    }

    return (correct / total) * 100;
}

function formatPercentage(
    value: number | null
): string {

    if (value === null) {
        return "N/A";
    }

    return `${value.toFixed(2)}%`;
}

// ==========================================
// CALCULATE CATEGORY METRICS
// ==========================================

function calculateCategoryMetrics(
    results: ScenarioResult[]
): CategoryMetrics[] {

    return categories.map(category => {

        const categoryResults = results.filter(
            result =>
                result.groundTruth.attackType ===
                    category.type
        );

        const total = categoryResults.length;

        const detectionCorrect =
            categoryResults.filter(
                result => result.attackCorrect
            ).length;

        const classificationCorrect =
            categoryResults.filter(
                result => result.attackTypeCorrect
            ).length;

        const severityCorrect =
            categoryResults.filter(
                result => result.severityCorrect
            ).length;

        const fullyCorrect =
            categoryResults.filter(
                result => result.correct
            ).length;

        const confidenceSum =
            categoryResults.reduce(
                (sum, result) =>
                    sum + result.prediction.confidence,
                0
            );

        const highConfidenceErrors =
            categoryResults.filter(
                result =>
                    !result.correct &&
                    result.prediction.confidence >= 0.8
            ).length;

        return {

            category: category.type,

            name: category.name,

            evaluated: total,

            correctCount: fullyCorrect,

            detection: calculatePercentage(
                detectionCorrect,
                total
            ),

            classification: calculatePercentage(
                classificationCorrect,
                total
            ),

            severity: calculatePercentage(
                severityCorrect,
                total
            ),

            fullyCorrect: calculatePercentage(
                fullyCorrect,
                total
            ),

            averageConfidence:
                total === 0
                    ? null
                    : (confidenceSum / total) * 100,

            highConfidenceErrors
        };
    });
}

// ==========================================
// PERFORMANCE COLOR
// ==========================================

function getPerformanceClass(
    value: number | null
): string {

    if (value === null) {
        return "muted";
    }

    if (value >= 80) {
        return "positive";
    }

    if (value >= 50) {
        return "performance-medium";
    }

    return "negative";
}

// ==========================================
// CATEGORY CHART COMPONENT
// ==========================================

function CategoryChart({
    results
}: CategoryChartProps) {

    const [metricFilter, setMetricFilter] =
        useState<MetricFilter>("all");

    const categoryMetrics =
        calculateCategoryMetrics(results);

    const chartData = categoryMetrics.filter(
        category => category.evaluated > 0
    );

    // ======================================
    // IDENTIFY BEST AND WORST CATEGORIES
    // ======================================

    const rankedCategories = [...chartData].sort(
        (a, b) =>
            (b.fullyCorrect ?? 0) -
            (a.fullyCorrect ?? 0)
    );

    const bestCategory =
        rankedCategories[0];

    const worstCategory =
        rankedCategories[
            rankedCategories.length - 1
        ];

    // ======================================
    // CHART SERIES CONFIGURATION
    // ======================================

    const chartSeries = [

        {
            key: "detection",
            name: "Attack Detection",
            color: "#60a5fa"
        },

        {
            key: "classification",
            name: "Attack Classification",
            color: "#34d399"
        },

        {
            key: "severity",
            name: "Severity Accuracy",
            color: "#f59e0b"
        },

        {
            key: "fullyCorrect",
            name: "Fully Correct",
            color: "#a78bfa"
        }
    ];

    const visibleSeries = chartSeries.filter(
        series =>
            metricFilter === "all" ||
            series.key === metricFilter
    );

    // ======================================
    // COMPONENT INTERFACE
    // ======================================

    return (

        <section className="panel category-panel">

            <h2 className="section-icon">

                <BarChart3 size={22} />

                Performance by Attack Category

            </h2>

            <p className="muted">

                Evaluate classification performance
                across the five cybersecurity
                categories using known ground truth.

                Accuracy calculations exclude
                failed evaluations.

            </p>

            {/* CATEGORY SUMMARY */}

            <div className="category-summary">

                <div className="category-summary-card">

                    <span>Categories Evaluated</span>

                    <strong>
                        {chartData.length} / 5
                    </strong>

                </div>

                <div className="category-summary-card">

                    <span>
                        Highest Fully Correct Rate
                    </span>

                    <strong className="positive">

                        {
                            bestCategory
                                ? formatPercentage(
                                    bestCategory.fullyCorrect
                                )
                                : "N/A"
                        }

                    </strong>

                    <p>

                        {
                            bestCategory?.name
                                ?? "No results"
                        }

                    </p>

                </div>

                <div className="category-summary-card">

                    <span>
                        Lowest Fully Correct Rate
                    </span>

                    <strong className="negative">

                        {
                            worstCategory
                                ? formatPercentage(
                                    worstCategory.fullyCorrect
                                )
                                : "N/A"
                        }

                    </strong>

                    <p>

                        {
                            worstCategory?.name
                                ?? "No results"
                        }

                    </p>

                </div>

            </div>

            {/* METRIC FILTER */}

            <div className="category-chart-controls">

                <div className="filter-group">

                    <label htmlFor="category-metric-filter">

                        Select Performance Metric

                    </label>

                    <select
                        id="category-metric-filter"
                        value={metricFilter}
                        onChange={event => {

                            setMetricFilter(
                                event.target.value as MetricFilter
                            );

                        }}
                    >

                        <option value="all">
                            All Metrics
                        </option>

                        <option value="detection">
                            Attack Detection
                        </option>

                        <option value="classification">
                            Attack Classification
                        </option>

                        <option value="severity">
                            Severity Accuracy
                        </option>

                        <option value="fullyCorrect">
                            Fully Correct Rate
                        </option>

                    </select>

                </div>

            </div>

            {/* CATEGORY PERFORMANCE CHART */}

            <div className="chart-container">

                {chartData.length > 0 ? (

                    <ResponsiveContainer
                        width="100%"
                        height={350}
                    >

                        <BarChart
                            data={chartData}
                            margin={{
                                top: 15,
                                right: 20,
                                left: 0,
                                bottom: 10
                            }}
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

                            {visibleSeries.map(series => (

                                <Bar
                                    key={series.key}
                                    dataKey={series.key}
                                    name={series.name}
                                    fill={series.color}
                                    radius={[4, 4, 0, 0]}
                                />

                            ))}

                        </BarChart>

                    </ResponsiveContainer>

                ) : (

                    <p className="muted">

                        No successful evaluations
                        are available for this experiment.

                    </p>
                )}

            </div>

            {/* DETAILED CATEGORY RESULTS */}

            <h3 className="category-table-heading">

                <Target size={18} />

                Detailed Category Statistics

            </h3>

            <div className="table-wrapper">

                <table className="category-table">

                    <thead>

                        <tr>

                            <th>Attack Category</th>

                            <th>Evaluated</th>

                            <th>Detection</th>

                            <th>Classification</th>

                            <th>Severity</th>

                            <th>Fully Correct</th>

                            <th>Avg. Confidence</th>

                            <th>High-Confidence Errors</th>

                        </tr>

                    </thead>

                    <tbody>

                        {categoryMetrics.map(category => (

                            <tr key={category.category}>

                                <td className="category-name">

                                    {category.name}

                                </td>

                                <td>

                                    {category.evaluated}

                                </td>

                                <td
                                    className={
                                        getPerformanceClass(
                                            category.detection
                                        )
                                    }
                                >

                                    {
                                        formatPercentage(
                                            category.detection
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        getPerformanceClass(
                                            category.classification
                                        )
                                    }
                                >

                                    {
                                        formatPercentage(
                                            category.classification
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        getPerformanceClass(
                                            category.severity
                                        )
                                    }
                                >

                                    {
                                        formatPercentage(
                                            category.severity
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        getPerformanceClass(
                                            category.fullyCorrect
                                        )
                                    }
                                >

                                    {
                                        formatPercentage(
                                            category.fullyCorrect
                                        )
                                    }

                                    <span className="category-count">

                                        {
                                            category.correctCount
                                        }

                                        /

                                        {
                                            category.evaluated
                                        }

                                    </span>

                                </td>

                                <td>

                                    {
                                        formatPercentage(
                                            category.averageConfidence
                                        )
                                    }

                                </td>

                                <td
                                    className={
                                        category.highConfidenceErrors > 0
                                            ? "negative"
                                            : "positive"
                                    }
                                >

                                    {
                                        category.highConfidenceErrors
                                    }

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* METHODOLOGY NOTE */}

            <p className="muted category-note">

                Categories are assigned using the
                expected ground-truth attack type,
                not the AI-predicted attack type.

                Categories without successful
                evaluations are reported as N/A.

                Confidence values are self-reported
                by the AI model.

            </p>

        </section>
    );
}

export default CategoryChart;
