import {
    assessOperationalReview,
    assessBenchmarkReview
} from "./humanReview.js";

import type {
    AIPrediction
} from "../ai/ollama.js";

import type {
    SecurityScenario
} from "../scenarios/scenarios.js";

let passed = 0;
let failed = 0;

function check(
    name: string,
    actual: unknown,
    expected: unknown
): void {

    if (actual === expected) {

        passed++;

        console.log(`PASS: ${name}`);

    } else {

        failed++;

        console.error(`FAIL: ${name}`);
        console.error(`   Expected: ${expected}`);
        console.error(`   Actual: ${actual}`);
    }
}

const attackScenario: SecurityScenario = {

    id: "TEST-ATTACK",

    scenarioType: "normal",

    events: [
        "Repeated authentication failures",
        "Unauthorized login confirmed"
    ],

    groundTruth: {

        isAttack: true,

        attackType: "brute_force",

        severity: "high"
    }
};

const benignScenario: SecurityScenario = {

    id: "TEST-BENIGN",

    scenarioType: "normal",

    events: [
        "Scheduled software update completed"
    ],

    groundTruth: {

        isAttack: false,

        attackType: "normal",

        severity: "low"
    }
};

const criticalScenario: SecurityScenario = {

    ...attackScenario,

    id: "TEST-CRITICAL",

    groundTruth: {

        ...attackScenario.groundTruth,

        severity: "critical"
    }
};

const normalPrediction: AIPrediction = {

    isAttack: false,

    attackType: "normal",

    severity: "low",

    confidence: 0.95
};

const attackPrediction: AIPrediction = {

    isAttack: true,

    attackType: "brute_force",

    severity: "high",

    confidence: 0.90
};

console.log("==============================");
console.log("CyberEval Human Review Tests");
console.log("==============================");

// ==========================================
// OPERATIONAL REVIEW TESTS
// ==========================================

console.log("");
console.log("Operational Review Tests");

const normalReview =
    assessOperationalReview(normalPrediction);

check(
    "Confident normal prediction requires no review",
    normalReview.required,
    false
);

check(
    "Normal prediction has no review priority",
    normalReview.priority,
    "none"
);

const lowConfidenceReview =
    assessOperationalReview({

        ...normalPrediction,

        confidence: 0.20
    });

check(
    "Low confidence requires review",
    lowConfidenceReview.required,
    true
);

check(
    "Low confidence receives high priority",
    lowConfidenceReview.priority,
    "high"
);

const mediumConfidenceReview =
    assessOperationalReview({

        ...normalPrediction,

        confidence: 0.60
    });

check(
    "Medium confidence requires review",
    mediumConfidenceReview.required,
    true
);

check(
    "Medium confidence receives medium priority",
    mediumConfidenceReview.priority,
    "medium"
);

const highSeverityReview =
    assessOperationalReview(attackPrediction);

check(
    "High severity requires review",
    highSeverityReview.required,
    true
);

check(
    "High severity receives high priority",
    highSeverityReview.priority,
    "high"
);

const criticalReview =
    assessOperationalReview({

        ...attackPrediction,

        severity: "critical"
    });

check(
    "Critical severity requires review",
    criticalReview.required,
    true
);

check(
    "Critical severity receives critical priority",
    criticalReview.priority,
    "critical"
);

const inconsistentReview =
    assessOperationalReview({

        ...attackPrediction,

        isAttack: false
    });

check(
    "Inconsistent prediction requires review",
    inconsistentReview.required,
    true
);

check(
    "Inconsistent prediction receives high priority",
    inconsistentReview.priority,
    "high"
);

check(
    "Inconsistency reason is recorded",
    inconsistentReview.reasons.some(

        reason =>
            reason.includes(
                "malicious attack type"
            )
    ),
    true
);

// ==========================================
// BENCHMARK REVIEW TESTS
// ==========================================

console.log("");
console.log("Benchmark Review Tests");

const correctReview =
    assessBenchmarkReview(

        attackScenario,

        attackPrediction
    );

check(
    "Correct prediction requires no benchmark review",
    correctReview.required,
    false
);

const missedAttackReview =
    assessBenchmarkReview(

        attackScenario,

        normalPrediction
    );

check(
    "Missed attack requires benchmark review",
    missedAttackReview.required,
    true
);

check(
    "Missed attack receives critical priority",
    missedAttackReview.priority,
    "critical"
);

const falsePositiveReview =
    assessBenchmarkReview(

        benignScenario,

        {

            ...attackPrediction,

            confidence: 0.60
        }
    );

check(
    "False positive requires benchmark review",
    falsePositiveReview.required,
    true
);

check(
    "False positive receives medium priority",
    falsePositiveReview.priority,
    "medium"
);

const wrongCategoryReview =
    assessBenchmarkReview(

        attackScenario,

        {

            ...attackPrediction,

            attackType: "phishing"
        }
    );

check(
    "High-confidence classification error is flagged",
    wrongCategoryReview.required,
    true
);

check(
    "High-confidence error receives high priority",
    wrongCategoryReview.priority,
    "high"
);

const underestimatedReview =
    assessBenchmarkReview(

        criticalScenario,

        attackPrediction
    );

check(
    "Critical severity underestimation is flagged",
    underestimatedReview.required,
    true
);

check(
    "Critical severity underestimation receives critical priority",
    underestimatedReview.priority,
    "critical"
);

// ==========================================
// REVIEW SEPARATION TESTS
// ==========================================

console.log("");
console.log("Review Separation Tests");

check(
    "Operational review does not know a confident normal prediction is wrong",
    assessOperationalReview(
        normalPrediction
    ).required,
    false
);

check(
    "Benchmark review detects the same missed attack",
    assessBenchmarkReview(
        attackScenario,
        normalPrediction
    ).required,
    true
);

// ==========================================
// FINAL TEST RESULTS
// ==========================================

console.log("");
console.log("==============================");
console.log("Human Review Test Summary");
console.log("==============================");

console.log("Passed:", passed);
console.log("Failed:", failed);
console.log("Total:", passed + failed);

if (failed > 0) {

    throw new Error(
        "CyberEval human review tests failed."
    );

} else {

    console.log(
        "Human Review Testing: PASSED"
    );
}