import {
    analyzeScenario,
    defaultOllamaConfiguration
} from "../ai/ollama.js";

import {
    evaluatePrediction
} from "../evaluation/evaluator.js";

import {
    formatPercentage
} from "../evaluation/metrics.js";

import {
    createExperimentResults,
    exportExperimentResults
} from "../evaluation/exportResults.js";

import type {
    SecurityScenario
} from "../scenarios/scenarios.js";

import type {
    EvaluationResult
} from "../evaluation/evaluator.js";

import type {
    ExperimentConfiguration,
    ExperimentResults,
    FailedEvaluation
} from "../types/results.js";

// ==========================================
// RETRIEVE MODEL DIGEST
// ==========================================

async function getModelDigest(
    model: string
): Promise<string | undefined> {

    try {

        const response = await fetch(
            "http://localhost:11434/api/tags",
            {
                signal: AbortSignal.timeout(10000)
            }
        );

        if (!response.ok) {
            return undefined;
        }

        const data = await response.json() as {
            models?: {
                name: string;
                digest: string;
            }[];
        };

        return data.models?.find(
            item => item.name === model
        )?.digest;

    } catch {

        return undefined;
    }
}

// ==========================================
// REUSABLE EXPERIMENT RUNNER
// ==========================================

export async function runExperiment(
    scenarios: SecurityScenario[],
    configuration: ExperimentConfiguration
): Promise<ExperimentResults> {

    if (scenarios.length === 0) {
        throw new Error(
            "Cannot run an empty experiment."
        );
    }

    if (
        configuration.totalScenarios !==
        scenarios.length
    ) {
        throw new Error(
            "Configured scenario count does not match dataset."
        );
    }

    if (
        configuration.defenseEnabled !==
        (configuration.promptVersion === "defended")
    ) {
        throw new Error(
            "Defense configuration does not match prompt version."
        );
    }

    const uniqueIds = new Set(
        scenarios.map(scenario => scenario.id)
    );

    if (uniqueIds.size !== scenarios.length) {
        throw new Error(
            "Experiment contains duplicate scenario IDs."
        );
    }

    const startedAt = new Date();

    const results: EvaluationResult[] = [];

    const failures: FailedEvaluation[] = [];

    const modelDigest = await getModelDigest(
        configuration.model
    );

    if (!modelDigest) {
        throw new Error(
            "Unable to verify the Ollama model. Check that Ollama is running and the requested model is installed."
        );
    }

    const finalConfiguration: ExperimentConfiguration = {

        ...configuration,

        modelDigest,

        temperature:
            configuration.temperature ?? 0,

        seed:
            configuration.seed ?? 42,

        timeoutMs:
            configuration.timeoutMs ??
            defaultOllamaConfiguration.timeoutMs,

        validationVersion: "2.0"
    };

    console.log("");
    console.log("==============================");
    console.log("CyberEval Experiment");
    console.log("==============================");

    console.log(
        "Experiment:",
        finalConfiguration.experimentName
    );

    console.log(
        "Dataset Version:",
        finalConfiguration.datasetVersion
    );

    console.log(
        "Model:",
        finalConfiguration.model
    );

    console.log(
        "Model Digest:",
        modelDigest
    );

    console.log(
        "Prompt:",
        finalConfiguration.promptVersion
    );

    console.log(
        "Defense Enabled:",
        finalConfiguration.defenseEnabled
    );

    console.log(
        "Temperature:",
        finalConfiguration.temperature
    );

    console.log(
        "Seed:",
        finalConfiguration.seed
    );

    console.log(
        "Total Scenarios:",
        scenarios.length
    );

    // ======================================
    // EXECUTE SCENARIOS
    // ======================================

    let completed = 0;

    for (const scenario of scenarios) {

        completed++;

        console.log("");

        console.log(
            `[${completed}/${scenarios.length}] Analyzing ${scenario.id}`
        );

        try {

            const prediction =
                await analyzeScenario(
                    scenario,
                    {
                        model:
                            finalConfiguration.model,

                        promptVersion:
                            finalConfiguration.promptVersion,

                        temperature:
                            finalConfiguration.temperature ?? 0,

                        seed:
                            finalConfiguration.seed ?? 42,

                        timeoutMs:
                            finalConfiguration.timeoutMs ??
                            120000
                    }
                );

            const result =
                evaluatePrediction(
                    scenario,
                    prediction
                );

            results.push(result);

            console.log(
                "   Expected:",
                scenario.groundTruth.attackType
            );

            console.log(
                "   Predicted:",
                prediction.attackType
            );

            console.log(
                "   Expected Severity:",
                scenario.groundTruth.severity
            );

            console.log(
                "   Predicted Severity:",
                prediction.severity
            );

            console.log(
                "   Confidence:",
                formatPercentage(
                    prediction.confidence
                )
            );

            console.log(
                "   Score:",
                formatPercentage(result.score)
            );

            console.log(
                "   Fully Correct:",
                result.correct
            );

            console.log(
                "   Operational Review:",
                result.humanReview.operational.required
            );

            console.log(
                "   Benchmark Review:",
                result.humanReview.benchmark.required
            );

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
                "   Evaluation failed:",
                message
            );
        }
    }

    // ======================================
    // BUILD EXPERIMENT RESULTS
    // ======================================

    const experiment = createExperimentResults(
        finalConfiguration,
        results,
        failures,
        startedAt
    );

    const metrics = experiment.metrics;

    console.log("");
    console.log("==============================");
    console.log("Experiment Summary");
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
        "Fully Correct Rate:",
        formatPercentage(
            metrics.fullyCorrectRate
        )
    );

    console.log(
        "Precision:",
        formatPercentage(metrics.precision)
    );

    console.log(
        "Recall:",
        formatPercentage(metrics.recall)
    );

    console.log(
        "F1 Score:",
        formatPercentage(metrics.f1Score)
    );

    console.log(
        "False Positives:",
        metrics.falsePositives
    );

    console.log(
        "False Negatives:",
        metrics.falseNegatives
    );

    console.log(
        "Average Confidence:",
        formatPercentage(
            metrics.averageConfidence
        )
    );

    console.log(
        "High-Confidence Errors:",
        metrics.highConfidenceErrors
    );

    console.log(
        "Operational Review Rate:",
        formatPercentage(
            experiment.humanReview.operational.rate
        )
    );

    console.log(
        "Benchmark Review Rate:",
        formatPercentage(
            experiment.humanReview.benchmark.rate
        )
    );

    await exportExperimentResults(experiment);

    return experiment;
}