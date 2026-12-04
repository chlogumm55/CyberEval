import {
    mkdir,
    writeFile
} from "node:fs/promises";

import {
    join
} from "node:path";

import {
    randomUUID
} from "node:crypto";

import {
    calculateMetrics
} from "./metrics.js";

import {
    analyzeConfidence
} from "./confidence.js";

import type {
    EvaluationResult
} from "./evaluator.js";

import type {
    ReviewPriority
} from "./humanReview.js";

import type {

    ExperimentConfiguration,

    ExperimentResults,

    FailedEvaluation,

    HumanReviewSummary,

    ReviewSummary

} from "../types/results.js";

// ==========================================
// GENERATE EXPERIMENT ID
// ==========================================

function generateExperimentId(): string {

    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-");

    return `EXP-${timestamp}-${randomUUID()}`;
}

// ==========================================
// CALCULATE REVIEW SUMMARY
// ==========================================

function calculateReviewSummary(

    results: EvaluationResult[],

    reviewType: "operational" | "benchmark"

): ReviewSummary {

    const priorities: Record<
        ReviewPriority,
        number
    > = {

        none: 0,

        low: 0,

        medium: 0,

        high: 0,

        critical: 0
    };

    let required = 0;

    for (const result of results) {

        const review =
            result.humanReview[reviewType];

        priorities[review.priority]++;

        if (review.required) {

            required++;
        }
    }

    return {

        required,

        rate:

            results.length > 0

                ? required / results.length

                : null,

        priorities
    };
}

export function summarizeHumanReview(

    results: EvaluationResult[]

): HumanReviewSummary {

    return {

        operational:
            calculateReviewSummary(

                results,

                "operational"
            ),

        benchmark:
            calculateReviewSummary(

                results,

                "benchmark"
            )
    };
}

// ==========================================
// BUILD EXPERIMENT RESULTS
// ==========================================

export function createExperimentResults(

    configuration: ExperimentConfiguration,

    results: EvaluationResult[],

    failures: FailedEvaluation[],

    startedAt: Date

): ExperimentResults {

    const completedAt = new Date();

    if (
        results.length + failures.length !==
        configuration.totalScenarios
    ) {

        throw new Error(

            "Experiment result count does not match the configured scenario count."
        );
    }

    return {

        schemaVersion: "1.0",

        experimentId:
            generateExperimentId(),

        generatedAt:
            completedAt.toISOString(),

        startedAt:
            startedAt.toISOString(),

        completedAt:
            completedAt.toISOString(),

        durationMs:

            completedAt.getTime() -
            startedAt.getTime(),

        configuration,

        metrics:
            calculateMetrics(

                results,

                configuration.totalScenarios
            ),

        confidenceAnalysis:
            analyzeConfidence(results),

        humanReview:
            summarizeHumanReview(results),

        results,

        failures
    };
}

// ==========================================
// EXPORT RESULTS TO JSON
// ==========================================

export async function exportExperimentResults(

    experiment: ExperimentResults

): Promise<string> {

    const resultsDirectory =
        join("results");

    const experimentsDirectory =
        join(

            resultsDirectory,

            "experiments"
        );

    await mkdir(

        experimentsDirectory,

        {

            recursive: true
        }
    );

    const experimentFile = join(

        experimentsDirectory,

        `${experiment.experimentId}.json`
    );

    const latestFile = join(

        resultsDirectory,

        "latest-results.json"
    );

    const json = JSON.stringify(

        experiment,

        null,

        2
    );

    // Preserve the historical experiment.
    // The wx flag prevents accidental overwriting.

    await writeFile(

        experimentFile,

        json,

        {

            encoding: "utf8",

            flag: "wx"
        }
    );

    // Update the latest results file.

    await writeFile(

        latestFile,

        json,

        "utf8"
    );

    console.log("");
    console.log("==============================");
    console.log("Experiment Results Export");
    console.log("==============================");

    console.log(

        "Experiment ID:",

        experiment.experimentId
    );

    console.log(

        "Historical Results:",

        experimentFile
    );

    console.log(

        "Latest Results:",

        latestFile
    );

    console.log(

        "Experiment Duration:",

        `${(
            experiment.durationMs / 1000
        ).toFixed(2)} seconds`
    );

    console.log(

        "Results Export: SUCCESS"
    );

    return experimentFile;
}