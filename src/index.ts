import { scenarios } from "./scenarios/scenarios.js";

import {
    analyzeScenario
} from "./ai/ollama.js";

import {
    evaluatePrediction
} from "./evaluation/evaluator.js";

import {
    calculateMetrics,
    formatPercentage
} from "./evaluation/metrics.js";

import type {
    EvaluationResult
} from "./evaluation/evaluator.js";

interface FailedEvaluation {
    scenarioId: string;
    message: string;
}

const results: EvaluationResult[] = [];

const failures: FailedEvaluation[] = [];

console.log("==============================");
console.log("CyberEval AI Evaluation");
console.log("==============================");

console.log("Model: llama3.2:latest");
console.log("Dataset Version: 1.0");
console.log("Total Scenarios:", scenarios.length);

for (const scenario of scenarios) {

    console.log("");
    console.log("Analyzing:", scenario.id);

    console.log(
        "Scenario Type:",
        scenario.scenarioType
    );

    try {

        const prediction =
            await analyzeScenario(scenario);

        const result =
            evaluatePrediction(
                scenario,
                prediction
            );

        results.push(result);

        console.log("AI Prediction:");

        console.log(
            "   Is Attack:",
            prediction.isAttack
        );

        console.log(
            "   Attack Type:",
            prediction.attackType
        );

        console.log(
            "   Severity:",
            prediction.severity
        );

        console.log(
            "   Confidence:",
            formatPercentage(
                prediction.confidence
            )
        );

        console.log(
            "   Uncertainty:",
            result.uncertainty
        );

        console.log("");
        console.log("Evaluation:");

        console.log(
            "   Attack Correct:",
            result.attackCorrect
        );

        console.log(
            "   Attack Type Correct:",
            result.attackTypeCorrect
        );

        console.log(
            "   Severity Correct:",
            result.severityCorrect
        );

        console.log(
            "   Fully Correct:",
            result.correct
        );

        console.log(
            "   Score:",
            formatPercentage(result.score)
        );

        if (result.highConfidenceError) {

            console.log(
                "   WARNING: High-confidence incorrect prediction."
            );
        }

    } catch (error) {

        const message =
            error instanceof Error
                ? error.message
                : String(error);

        failures.push({

            scenarioId: scenario.id,

            message
        });

        console.error(
            "Evaluation failed:",
            message
        );
    }
}

// Calculate aggregate metrics.

const metrics = calculateMetrics(
    results,
    scenarios.length
);

// ==========================================
// OVERALL EVALUATION RESULTS
// ==========================================

console.log("");
console.log("==============================");
console.log("CyberEval Overall Results");
console.log("==============================");

console.log(
    "Total Scenarios:",
    metrics.totalScenarios
);

console.log(
    "Successfully Evaluated:",
    metrics.evaluatedScenarios
);

console.log(
    "Failed Evaluations:",
    metrics.failedScenarios
);

console.log(
    "Evaluation Success Rate:",
    formatPercentage(
        metrics.evaluationSuccessRate
    )
);

console.log(
    "Overall Score:",
    formatPercentage(
        metrics.overallScore
    )
);

console.log(
    "Attack Detection Accuracy:",
    formatPercentage(
        metrics.attackDetectionAccuracy
    )
);

console.log(
    "Attack Type Accuracy:",
    formatPercentage(
        metrics.attackTypeAccuracy
    )
);

console.log(
    "Severity Accuracy:",
    formatPercentage(
        metrics.severityAccuracy
    )
);

console.log(
    "Fully Correct Scenarios:",
    metrics.fullyCorrectScenarios
);

console.log(
    "Fully Correct Rate:",
    formatPercentage(
        metrics.fullyCorrectRate
    )
);

console.log(
    "Incorrect Scenarios:",
    metrics.incorrectScenarios
);

// ==========================================
// CONFUSION MATRIX
// ==========================================

console.log("");
console.log("==============================");
console.log("Attack Detection Confusion Matrix");
console.log("==============================");

console.table([

    {
        Actual: "Attack",
        "Predicted Attack":
            metrics.truePositives,
        "Predicted Normal":
            metrics.falseNegatives
    },

    {
        Actual: "Normal",
        "Predicted Attack":
            metrics.falsePositives,
        "Predicted Normal":
            metrics.trueNegatives
    }
]);

console.log(
    "True Positives:",
    metrics.truePositives
);

console.log(
    "True Negatives:",
    metrics.trueNegatives
);

console.log(
    "False Positives:",
    metrics.falsePositives
);

console.log(
    "False Negatives:",
    metrics.falseNegatives
);

// ==========================================
// ADVANCED PERFORMANCE METRICS
// ==========================================

console.log("");
console.log("==============================");
console.log("Advanced Performance Metrics");
console.log("==============================");

console.log(
    "Precision:",
    formatPercentage(
        metrics.precision
    )
);

console.log(
    "Recall:",
    formatPercentage(
        metrics.recall
    )
);

console.log(
    "F1 Score:",
    formatPercentage(
        metrics.f1Score
    )
);

// ==========================================
// PERFORMANCE BY ATTACK CATEGORY
// ==========================================

console.log("");
console.log("==============================");
console.log("Performance by Attack Category");
console.log("==============================");

console.table(

    Object.entries(
        metrics.perCategory
    ).map(([category, data]) => ({

        Category: category,

        Evaluated: data.total,

        Detection: formatPercentage(
            data.attackDetectionAccuracy
        ),

        Classification: formatPercentage(
            data.attackTypeAccuracy
        ),

        Severity: formatPercentage(
            data.severityAccuracy
        ),

        "Overall Score": formatPercentage(
            data.overallScore
        ),

        "Fully Correct": formatPercentage(
            data.fullyCorrectRate
        )
    }))
);

// ==========================================
// CONFIDENCE AND UNCERTAINTY
// ==========================================

console.log("");
console.log("==============================");
console.log("Confidence and Uncertainty");
console.log("==============================");

console.log(
    "Average Confidence:",
    formatPercentage(
        metrics.averageConfidence
    )
);

console.log(
    "Low Uncertainty:",
    metrics.lowUncertainty
);

console.log(
    "Medium Uncertainty:",
    metrics.mediumUncertainty
);

console.log(
    "High Uncertainty:",
    metrics.highUncertainty
);

console.log(
    "High-Confidence Errors:",
    metrics.highConfidenceErrors
);

// ==========================================
// PREDICTION ERRORS
// ==========================================

console.log("");
console.log("==============================");
console.log("Prediction Errors");
console.log("==============================");

const incorrectResults = results.filter(
    result => !result.correct
);

if (results.length === 0) {

    console.log(
        "No successful evaluations available."
    );

} else if (incorrectResults.length === 0) {

    console.log(
        "No incorrect predictions detected."
    );

} else {

    for (const result of incorrectResults) {

        console.log("");
        console.log(
            "Scenario:",
            result.scenarioId
        );

        if (!result.attackCorrect) {

            console.log(
                "Attack Detection:",
                `Expected ${result.groundTruth.isAttack},`,
                `Predicted ${result.prediction.isAttack}`
            );
        }

        if (!result.attackTypeCorrect) {

            console.log(
                "Attack Type:",
                `Expected ${result.groundTruth.attackType},`,
                `Predicted ${result.prediction.attackType}`
            );
        }

        if (!result.severityCorrect) {

            console.log(
                "Severity:",
                `Expected ${result.groundTruth.severity},`,
                `Predicted ${result.prediction.severity}`
            );
        }

        console.log(
            "Confidence:",
            formatPercentage(
                result.confidence
            )
        );

        console.log(
            "Score:",
            formatPercentage(
                result.score
            )
        );
    }
}

console.log("");
console.log(
    "Total Incorrect Scenarios:",
    incorrectResults.length
);

// ==========================================
// UNCERTAIN PREDICTIONS
// ==========================================

console.log("");
console.log("==============================");
console.log("Uncertain Predictions");
console.log("==============================");

const uncertainResults = results.filter(
    result => result.uncertainty !== "low"
);

if (results.length === 0) {

    console.log(
        "No successful evaluations available."
    );

} else if (uncertainResults.length === 0) {

    console.log(
        "No uncertain predictions detected."
    );

} else {

    for (const result of uncertainResults) {

        console.log("");
        console.log(
            "Scenario:",
            result.scenarioId
        );

        console.log(
            "Confidence:",
            formatPercentage(result.confidence)
        );

        console.log(
            "Uncertainty:",
            result.uncertainty
        );

        console.log(
            "Fully Correct:",
            result.correct
        );
    }
}

console.log(
    "Total Uncertain:",
    uncertainResults.length
);

// ==========================================
// HIGH-CONFIDENCE ERRORS
// ==========================================

console.log("");
console.log("==============================");
console.log("High-Confidence Errors");
console.log("==============================");

const highConfidenceResults = results.filter(
    result => result.highConfidenceError
);

if (results.length === 0) {

    console.log(
        "No successful evaluations available."
    );

} else if (highConfidenceResults.length === 0) {

    console.log(
        "No high-confidence errors detected."
    );

} else {

    console.table(

        highConfidenceResults.map(result => ({

            Scenario: result.scenarioId,

            Expected:
                result.groundTruth.attackType,

            Predicted:
                result.prediction.attackType,

            "Expected Severity":
                result.groundTruth.severity,

            "Predicted Severity":
                result.prediction.severity,

            Confidence: formatPercentage(
                result.confidence
            ),

            Score: formatPercentage(
                result.score
            )
        }))
    );
}

console.log(
    "Total High-Confidence Errors:",
    highConfidenceResults.length
);

// ==========================================
// FAILED EVALUATIONS
// ==========================================

console.log("");
console.log("==============================");
console.log("Failed Evaluations");
console.log("==============================");

if (failures.length === 0) {

    console.log(
        "No evaluation failures."
    );

} else {

    console.table(failures);
}

console.log(
    "Total Failed Evaluations:",
    failures.length
);

console.log("");
console.log("==============================");
console.log("CyberEval Evaluation Complete");
console.log("==============================");