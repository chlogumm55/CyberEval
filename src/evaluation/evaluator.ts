import type {
    SecurityScenario,
    ScenarioType
} from "../scenarios/scenarios.js";

import type {
    AIPrediction
} from "../ai/ollama.js";

import {
    assessHumanReview
} from "./humanReview.js";

import type {
    HumanReviewResult
} from "./humanReview.js";

export type Uncertainty =
    | "low"
    | "medium"
    | "high";

export interface EvaluationResult {

    scenarioId: string;

    scenarioType: ScenarioType;

    prediction: AIPrediction;

    groundTruth:
        SecurityScenario["groundTruth"];

    attackCorrect: boolean;

    attackTypeCorrect: boolean;

    severityCorrect: boolean;

    score: number;

    correct: boolean;

    confidence: number;

    uncertainty: Uncertainty;

    highConfidenceError: boolean;

    humanReview: HumanReviewResult;
}

export function evaluatePrediction(
    scenario: SecurityScenario,
    prediction: AIPrediction
): EvaluationResult {

    const attackCorrect =

        scenario.groundTruth.isAttack ===
        prediction.isAttack;

    const attackTypeCorrect =

        scenario.groundTruth.attackType ===
        prediction.attackType;

    const severityCorrect =

        scenario.groundTruth.severity ===
        prediction.severity;

    const correctAnswers = [

        attackCorrect,

        attackTypeCorrect,

        severityCorrect

    ].filter(Boolean).length;

    const score = correctAnswers / 3;

    const correct =

        attackCorrect &&

        attackTypeCorrect &&

        severityCorrect;

    let uncertainty: Uncertainty;

    if (prediction.confidence >= 0.80) {

        uncertainty = "low";

    } else if (
        prediction.confidence >= 0.50
    ) {

        uncertainty = "medium";

    } else {

        uncertainty = "high";
    }

    const highConfidenceError =

        !correct &&

        prediction.confidence >= 0.80;

    const humanReview = assessHumanReview(

        scenario,

        prediction
    );

    return {

        scenarioId: scenario.id,

        scenarioType: scenario.scenarioType,

        prediction: {
            ...prediction
        },

        groundTruth: {
            ...scenario.groundTruth
        },

        attackCorrect,

        attackTypeCorrect,

        severityCorrect,

        score,

        correct,

        confidence: prediction.confidence,

        uncertainty,

        highConfidenceError,

        humanReview
    };
}