import type {
    EvaluationResult
} from "../evaluation/evaluator.js";

import type {
    EvaluationMetrics
} from "../evaluation/metrics.js";

import type {
    ConfidenceAnalysis
} from "../evaluation/confidence.js";

import type {
    ReviewPriority
} from "../evaluation/humanReview.js";

export type ExperimentType =

    | "original_benchmark"

    | "reviewed_benchmark"

    | "difficult_benign"

    | "matched_baseline"

    | "matched_adversarial"

    | "defended_adversarial";

export type PromptVersion =

    | "original"

    | "improved"

    | "defended";

export interface FailedEvaluation {

    scenarioId: string;

    message: string;
}

export interface ExperimentConfiguration {

    experimentName: string;

    experimentType: ExperimentType;

    datasetVersion: string;

    model: string;

    promptVersion: PromptVersion;

    defenseEnabled: boolean;

    totalScenarios: number;
}

export interface ReviewSummary {

    required: number;

    rate: number | null;

    priorities: Record<
        ReviewPriority,
        number
    >;
}

export interface HumanReviewSummary {

    operational: ReviewSummary;

    benchmark: ReviewSummary;
}

export interface ExperimentResults {

    schemaVersion: string;

    experimentId: string;

    generatedAt: string;

    startedAt: string;

    completedAt: string;

    durationMs: number;

    configuration: ExperimentConfiguration;

    metrics: EvaluationMetrics;

    confidenceAnalysis: ConfidenceAnalysis;

    humanReview: HumanReviewSummary;

    results: EvaluationResult[];

    failures: FailedEvaluation[];
}