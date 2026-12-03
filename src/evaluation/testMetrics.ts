import {
    evaluatePrediction
} from "./evaluator.js";

import {
    calculateMetrics,
    formatPercentage
} from "./metrics.js";

import type {
    SecurityScenario
} from "../scenarios/scenarios.js";

import type {
    AIPrediction
} from "../ai/ollama.js";

let passed = 0;
let failed = 0;

function check(
    name: string,
    actual: unknown,
    expected: unknown
): void {

    const correct =
        typeof actual === "number" &&
        typeof expected === "number"
            ? Math.abs(actual - expected) < 0.000001
            : actual === expected;

    if (correct) {

        passed++;

        console.log(`PASS: ${name}`);

    } else {

        failed++;

        console.error(
            `FAIL: ${name}`
        );

        console.error(
            `   Expected: ${expected}`
        );

        console.error(
            `   Actual: ${actual}`
        );
    }
}

function createScenario(
    id: string,
    isAttack: boolean
): SecurityScenario {

    return {

        id,

        scenarioType: "normal",

        events: [
            "Synthetic metric testing event"
        ],

        groundTruth: {

            isAttack,

            attackType:
                isAttack
                    ? "brute_force"
                    : "normal",

            severity:
                isAttack
                    ? "high"
                    : "low"
        }
    };
}

function createPrediction(
    isAttack: boolean,
    confidence: number
): AIPrediction {

    return {

        isAttack,

        attackType:
            isAttack
                ? "brute_force"
                : "normal",

        severity:
            isAttack
                ? "high"
                : "low",

        confidence
    };
}

console.log("==============================");
console.log("CyberEval Metrics Tests");
console.log("==============================");

// True positive

const tp = evaluatePrediction(
    createScenario("TEST-001", true),
    createPrediction(true, 0.90)
);

// True negative

const tn = evaluatePrediction(
    createScenario("TEST-002", false),
    createPrediction(false, 0.85)
);

// False positive

const fp = evaluatePrediction(
    createScenario("TEST-003", false),
    createPrediction(true, 0.95)
);

// False negative

const fn = evaluatePrediction(
    createScenario("TEST-004", true),
    createPrediction(false, 0.40)
);

const results = [
    tp,
    tn,
    fp,
    fn
];

const metrics = calculateMetrics(
    results,
    4
);

// ==========================================
// CONFUSION MATRIX TESTS
// ==========================================

console.log("");
console.log("Confusion Matrix Tests");

check(
    "True positives",
    metrics.truePositives,
    1
);

check(
    "True negatives",
    metrics.trueNegatives,
    1
);

check(
    "False positives",
    metrics.falsePositives,
    1
);

check(
    "False negatives",
    metrics.falseNegatives,
    1
);

// ==========================================
// ACCURACY TESTS
// ==========================================

console.log("");
console.log("Accuracy Tests");

check(
    "Attack detection accuracy",
    metrics.attackDetectionAccuracy,
    0.50
);

check(
    "Attack type accuracy",
    metrics.attackTypeAccuracy,
    0.50
);

check(
    "Severity accuracy",
    metrics.severityAccuracy,
    0.50
);

check(
    "Overall score",
    metrics.overallScore,
    0.50
);

check(
    "Fully correct scenarios",
    metrics.fullyCorrectScenarios,
    2
);

check(
    "Fully correct rate",
    metrics.fullyCorrectRate,
    0.50
);

// ==========================================
// ADVANCED METRICS TESTS
// ==========================================

console.log("");
console.log("Advanced Metrics Tests");

check(
    "Precision",
    metrics.precision,
    0.50
);

check(
    "Recall",
    metrics.recall,
    0.50
);

check(
    "F1 score",
    metrics.f1Score,
    0.50
);

check(
    "Average confidence",
    metrics.averageConfidence,
    0.775
);

check(
    "High-confidence errors",
    metrics.highConfidenceErrors,
    1
);

check(
    "Brute-force detection accuracy",
    metrics.perCategory.brute_force
        .attackDetectionAccuracy,
    0.50
);

check(
    "Missing category accuracy",
    metrics.perCategory.phishing
        .attackTypeAccuracy,
    null
);

// ==========================================
// UNCERTAINTY BOUNDARY TESTS
// ==========================================

console.log("");
console.log("Uncertainty Boundary Tests");

const boundaryCases = [

    {
        confidence: 0,
        expected: "high"
    },

    {
        confidence: 0.49,
        expected: "high"
    },

    {
        confidence: 0.50,
        expected: "medium"
    },

    {
        confidence: 0.79,
        expected: "medium"
    },

    {
        confidence: 0.80,
        expected: "low"
    },

    {
        confidence: 1,
        expected: "low"
    }
];

for (const test of boundaryCases) {

    const result = evaluatePrediction(

        createScenario(
            "BOUNDARY-TEST",
            true
        ),

        createPrediction(
            true,
            test.confidence
        )
    );

    check(
        `Confidence ${test.confidence}`,
        result.uncertainty,
        test.expected
    );
}

// ==========================================
// FAILED EVALUATION TESTS
// ==========================================

console.log("");
console.log("Failed Evaluation Tests");

const emptyMetrics = calculateMetrics(
    [],
    100
);

check(
    "No successful evaluations",
    emptyMetrics.evaluatedScenarios,
    0
);

check(
    "All evaluations failed",
    emptyMetrics.failedScenarios,
    100
);

check(
    "Unavailable overall score",
    emptyMetrics.overallScore,
    null
);

check(
    "Unavailable precision",
    emptyMetrics.precision,
    null
);

check(
    "Unavailable recall",
    emptyMetrics.recall,
    null
);

check(
    "Unavailable F1 score",
    emptyMetrics.f1Score,
    null
);

check(
    "N/A percentage formatting",
    formatPercentage(null),
    "N/A"
);

const partialMetrics = calculateMetrics(
    results,
    5
);

check(
    "Partial evaluation failure",
    partialMetrics.failedScenarios,
    1
);

check(
    "Partial evaluation success rate",
    partialMetrics.evaluationSuccessRate,
    0.80
);

check(
    "Failures excluded from accuracy",
    partialMetrics.attackDetectionAccuracy,
    0.50
);

// ==========================================
// FINAL TEST RESULTS
// ==========================================

console.log("");
console.log("==============================");
console.log("Test Summary");
console.log("==============================");

console.log("Passed:", passed);
console.log("Failed:", failed);
console.log("Total:", passed + failed);

if (failed > 0) {

    throw new Error(
        "CyberEval metrics tests failed."
    );

} else {

    console.log(
        "Metrics Testing: PASSED"
    );
}