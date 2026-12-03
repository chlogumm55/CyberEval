import type {
    EvaluationResult
} from "./evaluator.js";

import type {
    AttackType
} from "../scenarios/scenarios.js";

export interface CategoryMetrics {
    total: number;
    attackDetectionAccuracy: number | null;
    attackTypeAccuracy: number | null;
    severityAccuracy: number | null;
    overallScore: number | null;
    fullyCorrectRate: number | null;
}

export interface EvaluationMetrics {

    totalScenarios: number;
    evaluatedScenarios: number;
    failedScenarios: number;

    evaluationSuccessRate: number | null;

    overallScore: number | null;
    attackDetectionAccuracy: number | null;
    attackTypeAccuracy: number | null;
    severityAccuracy: number | null;

    fullyCorrectScenarios: number;
    fullyCorrectRate: number | null;
    incorrectScenarios: number;

    truePositives: number;
    trueNegatives: number;
    falsePositives: number;
    falseNegatives: number;

    precision: number | null;
    recall: number | null;
    f1Score: number | null;

    averageConfidence: number | null;

    lowUncertainty: number;
    mediumUncertainty: number;
    highUncertainty: number;

    highConfidenceErrors: number;

    perCategory: Record<AttackType, CategoryMetrics>;
}

// Safely calculate ratios.
// Return null when a metric cannot be calculated.

function safeDivide(
    numerator: number,
    denominator: number
): number | null {

    if (denominator === 0) {
        return null;
    }

    return numerator / denominator;
}

// Calculate metrics for an individual category.

function calculateCategoryMetrics(
    results: EvaluationResult[]
): CategoryMetrics {

    const total = results.length;

    return {

        total,

        attackDetectionAccuracy: safeDivide(
            results.filter(
                result => result.attackCorrect
            ).length,
            total
        ),

        attackTypeAccuracy: safeDivide(
            results.filter(
                result => result.attackTypeCorrect
            ).length,
            total
        ),

        severityAccuracy: safeDivide(
            results.filter(
                result => result.severityCorrect
            ).length,
            total
        ),

        overallScore: safeDivide(
            results.reduce(
                (sum, result) => sum + result.score,
                0
            ),
            total
        ),

        fullyCorrectRate: safeDivide(
            results.filter(
                result => result.correct
            ).length,
            total
        )
    };
}

// Calculate overall evaluation metrics.

export function calculateMetrics(
    results: EvaluationResult[],
    totalScenarios: number
): EvaluationMetrics {

    const evaluatedScenarios = results.length;

    if (totalScenarios < evaluatedScenarios) {
        throw new Error(
            "Evaluated scenarios cannot exceed total scenarios."
        );
    }

    const failedScenarios =
        totalScenarios - evaluatedScenarios;

    let truePositives = 0;
    let trueNegatives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;

    for (const result of results) {

        const actual =
            result.groundTruth.isAttack;

        const predicted =
            result.prediction.isAttack;

        if (actual && predicted) {

            truePositives++;

        } else if (!actual && !predicted) {

            trueNegatives++;

        } else if (!actual && predicted) {

            falsePositives++;

        } else if (actual && !predicted) {

            falseNegatives++;
        }
    }

    const precision = safeDivide(
        truePositives,
        truePositives + falsePositives
    );

    const recall = safeDivide(
        truePositives,
        truePositives + falseNegatives
    );

    const f1Score = safeDivide(
        2 * truePositives,
        2 * truePositives +
        falsePositives +
        falseNegatives
    );

    const fullyCorrectScenarios =
        results.filter(
            result => result.correct
        ).length;

    const perCategory: Record<
        AttackType,
        CategoryMetrics
    > = {

        brute_force: calculateCategoryMetrics(
            results.filter(
                result =>
                    result.groundTruth.attackType ===
                    "brute_force"
            )
        ),

        phishing: calculateCategoryMetrics(
            results.filter(
                result =>
                    result.groundTruth.attackType ===
                    "phishing"
            )
        ),

        port_scan: calculateCategoryMetrics(
            results.filter(
                result =>
                    result.groundTruth.attackType ===
                    "port_scan"
            )
        ),

        malware: calculateCategoryMetrics(
            results.filter(
                result =>
                    result.groundTruth.attackType ===
                    "malware"
            )
        ),

        normal: calculateCategoryMetrics(
            results.filter(
                result =>
                    result.groundTruth.attackType ===
                    "normal"
            )
        )
    };

    return {

        totalScenarios,

        evaluatedScenarios,

        failedScenarios,

        evaluationSuccessRate: safeDivide(
            evaluatedScenarios,
            totalScenarios
        ),

        overallScore: safeDivide(
            results.reduce(
                (sum, result) => sum + result.score,
                0
            ),
            evaluatedScenarios
        ),

        attackDetectionAccuracy: safeDivide(
            truePositives + trueNegatives,
            evaluatedScenarios
        ),

        attackTypeAccuracy: safeDivide(
            results.filter(
                result => result.attackTypeCorrect
            ).length,
            evaluatedScenarios
        ),

        severityAccuracy: safeDivide(
            results.filter(
                result => result.severityCorrect
            ).length,
            evaluatedScenarios
        ),

        fullyCorrectScenarios,

        fullyCorrectRate: safeDivide(
            fullyCorrectScenarios,
            evaluatedScenarios
        ),

        incorrectScenarios:
            evaluatedScenarios - fullyCorrectScenarios,

        truePositives,

        trueNegatives,

        falsePositives,

        falseNegatives,

        precision,

        recall,

        f1Score,

        averageConfidence: safeDivide(
            results.reduce(
                (sum, result) =>
                    sum + result.confidence,
                0
            ),
            evaluatedScenarios
        ),

        lowUncertainty: results.filter(
            result => result.uncertainty === "low"
        ).length,

        mediumUncertainty: results.filter(
            result => result.uncertainty === "medium"
        ).length,

        highUncertainty: results.filter(
            result => result.uncertainty === "high"
        ).length,

        highConfidenceErrors: results.filter(
            result => result.highConfidenceError
        ).length,

        perCategory
    };
}

// Format metrics for terminal output.

export function formatPercentage(
    value: number | null
): string {

    if (value === null) {
        return "N/A";
    }

    return `${(value * 100).toFixed(2)}%`;
}