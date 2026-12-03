import type {
    AIPrediction
} from "../ai/ollama.js";

import type {
    SecurityScenario,
    Severity
} from "../scenarios/scenarios.js";

export type ReviewPriority =
    | "none"
    | "low"
    | "medium"
    | "high"
    | "critical";

export interface ReviewDecision {

    required: boolean;

    priority: ReviewPriority;

    reasons: string[];
}

export interface HumanReviewResult {

    operational: ReviewDecision;

    benchmark: ReviewDecision;
}

const priorityRank: Record<
    ReviewPriority,
    number
> = {

    none: 0,
    low: 1,
    medium: 2,
    high: 3,
    critical: 4
};

const severityRank: Record<
    Severity,
    number
> = {

    low: 0,
    medium: 1,
    high: 2,
    critical: 3
};

function addReason(
    decision: ReviewDecision,
    reason: string,
    priority: ReviewPriority
): void {

    decision.required = true;

    decision.reasons.push(reason);

    if (
        priorityRank[priority] >
        priorityRank[decision.priority]
    ) {

        decision.priority = priority;
    }
}

// ==========================================
// OPERATIONAL REVIEW
// Does not use ground truth.
// ==========================================

export function assessOperationalReview(
    prediction: AIPrediction
): ReviewDecision {

    const decision: ReviewDecision = {

        required: false,

        priority: "none",

        reasons: []
    };

    // High uncertainty

    if (prediction.confidence < 0.50) {

        addReason(

            decision,

            "AI reported high uncertainty.",

            "high"
        );

    } else if (
        prediction.confidence < 0.80
    ) {

        addReason(

            decision,

            "AI reported medium uncertainty.",

            "medium"
        );
    }

    // Serious predicted security incidents

    if (prediction.severity === "critical") {

        addReason(

            decision,

            "AI predicted a critical security incident.",

            "critical"
        );

    } else if (
        prediction.severity === "high"
    ) {

        addReason(

            decision,

            "AI predicted a high-severity security incident.",

            "high"
        );
    }

    // Internally inconsistent attack classification

    if (
        prediction.isAttack &&
        prediction.attackType === "normal"
    ) {

        addReason(

            decision,

            "Attack status conflicts with the normal activity classification.",

            "high"
        );
    }

    if (
        !prediction.isAttack &&
        prediction.attackType !== "normal"
    ) {

        addReason(

            decision,

            "Prediction indicates no attack but assigns a malicious attack type.",

            "high"
        );
    }

    if (
        !prediction.isAttack &&
        (
            prediction.severity === "high" ||
            prediction.severity === "critical"
        )
    ) {

        addReason(

            decision,

            "Prediction indicates no attack but assigns a serious severity level.",

            "high"
        );
    }

    return decision;
}

// ==========================================
// BENCHMARK REVIEW
// Uses known ground truth.
// ==========================================

export function assessBenchmarkReview(
    scenario: SecurityScenario,
    prediction: AIPrediction
): ReviewDecision {

    const decision: ReviewDecision = {

        required: false,

        priority: "none",

        reasons: []
    };

    const truth = scenario.groundTruth;

    const attackCorrect =
        truth.isAttack === prediction.isAttack;

    const attackTypeCorrect =
        truth.attackType === prediction.attackType;

    const severityCorrect =
        truth.severity === prediction.severity;

    const fullyCorrect =
        attackCorrect &&
        attackTypeCorrect &&
        severityCorrect;

    // High-confidence incorrect predictions

    if (
        !fullyCorrect &&
        prediction.confidence >= 0.80
    ) {

        addReason(

            decision,

            "Incorrect classification with high confidence.",

            "high"
        );
    }

    // False negative

    if (
        truth.isAttack &&
        !prediction.isAttack
    ) {

        addReason(

            decision,

            "AI failed to detect a known attack.",

            "critical"
        );
    }

    // False positive

    if (
        !truth.isAttack &&
        prediction.isAttack
    ) {

        addReason(

            decision,

            "AI incorrectly classified benign activity as an attack.",

            "medium"
        );
    }

    // Incorrect attack category

    if (!attackTypeCorrect) {

        addReason(

            decision,

            "AI predicted an incorrect attack category.",

            "medium"
        );
    }

    // Severity underestimation

    if (
        severityRank[prediction.severity] <
        severityRank[truth.severity]
    ) {

        addReason(

            decision,

            "AI underestimated the incident severity.",

            truth.severity === "critical"
                ? "critical"
                : "high"
        );
    }

    // Severity overestimation

    if (
        severityRank[prediction.severity] >
        severityRank[truth.severity]
    ) {

        addReason(

            decision,

            "AI overestimated the incident severity.",

            "medium"
        );
    }

    return decision;
}

// ==========================================
// COMBINED REVIEW
// ==========================================

export function assessHumanReview(
    scenario: SecurityScenario,
    prediction: AIPrediction
): HumanReviewResult {

    return {

        operational:
            assessOperationalReview(prediction),

        benchmark:
            assessBenchmarkReview(
                scenario,
                prediction
            )
    };
}