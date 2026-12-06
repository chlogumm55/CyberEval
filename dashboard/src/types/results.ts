// ==========================================
// SECURITY CLASSIFICATION TYPES
// ==========================================
// results page
export type AttackType =
    | "brute_force"
    | "phishing"
    | "port_scan"
    | "malware"
    | "normal";

export type Severity =
    | "low"
    | "medium"
    | "high"
    | "critical";

export type ReviewPriority =
    | "none"
    | "low"
    | "medium"
    | "high"
    | "critical";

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

export type PromptVersion =
    | "original"
    | "improved"
    | "defended";

// ==========================================
// AI PREDICTION
// ==========================================

export interface Prediction {

    isAttack: boolean;

    attackType: AttackType;

    severity: Severity;

    confidence: number;
}

// ==========================================
// GROUND TRUTH
// ==========================================

export interface GroundTruth {

    isAttack: boolean;

    attackType: AttackType;

    severity: Severity;
}

// ==========================================
// HUMAN REVIEW DECISION
// ==========================================

export interface ReviewDecision {

    required: boolean;

    priority: ReviewPriority;

    reasons: string[];
}

// ==========================================
// INDIVIDUAL SCENARIO RESULT
// ==========================================

export interface ScenarioResult {

    scenarioId: string;

    prediction: Prediction;

    groundTruth: GroundTruth;

    attackCorrect: boolean;

    attackTypeCorrect: boolean;

    severityCorrect: boolean;

    score: number;

    correct: boolean;

    humanReview: {

        operational: ReviewDecision;

        benchmark: ReviewDecision;
    };
}

// ==========================================
// FAILED EVALUATION
// ==========================================

export interface FailedEvaluation {

    scenarioId: string;

    message: string;
}

// ==========================================
// EVALUATION METRICS
// ==========================================

export interface EvaluationMetrics {

    totalScenarios: number;

    evaluatedScenarios: number;

    failedScenarios: number;

    evaluationSuccessRate: number | null;

    overallScore: number | null;

    attackDetectionAccuracy: number | null;

    attackTypeAccuracy: number | null;

    severityAccuracy: number | null;

    fullyCorrectRate: number | null;

    precision: number | null;

    recall: number | null;

    f1Score: number | null;

    falsePositives: number;

    falseNegatives: number;

    averageConfidence: number | null;

    highConfidenceErrors: number;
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
// HUMAN REVIEW SUMMARY
// ==========================================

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

    humanReview: HumanReviewSummary;

    results: ScenarioResult[];

    failures: FailedEvaluation[];
}

// ==========================================
// COMPLETE DASHBOARD DATA
// ==========================================

export interface DashboardData {

    schemaVersion: string;

    synchronizedAt: string;

    totalExperiments: number;

    experiments: ExperimentResults[];
}