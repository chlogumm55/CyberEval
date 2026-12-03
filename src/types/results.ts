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

// ==========================================
// EXPERIMENT TYPES
// ==========================================

export type ExperimentType =
    | "original_benchmark"
    | "improved_benchmark"
    | "reviewed_benchmark"
    | "difficult_benign"
    | "matched_baseline"
    | "matched_adversarial"
    | "defended_baseline"
    | "defended_adversarial";

// ==========================================
// PROMPT VERSIONS
// ==========================================

export type PromptVersion =
    | "original"
    | "improved"
    | "defended";

// ==========================================
// FAILED EVALUATION
// ==========================================

export interface FailedEvaluation {

    scenarioId: string;

    message: string;
}

// ==========================================
// EXPERIMENT CONFIGURATION
// ==========================================

export interface ExperimentConfiguration {

    experimentName: string;

    experimentType: ExperimentType;

    datasetVersion: string;

    model: string;

    modelDigest?: string;

    promptVersion: PromptVersion;

    defenseEnabled: boolean;

    totalScenarios: number;

    temperature?: number;

    seed?: number;

    timeoutMs?: number;

    validationVersion?: string;

    adversarialTechnique?: string;
}

// ==========================================
// REVIEW SUMMARY
// ==========================================

export interface ReviewSummary {

    required: number;

    rate: number | null;

    priorities: Record<
        ReviewPriority,
        number
    >;
}

// ==========================================
// HUMAN REVIEW SUMMARY
// ==========================================

export interface HumanReviewSummary {

    operational: ReviewSummary;

    benchmark: ReviewSummary;
}

// ==========================================
// COMPLETE EXPERIMENT RESULTS
// ==========================================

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