import {
    scenarios
} from "../scenarios/scenarios.js";

import {
    reviewedScenarios
} from "../scenarios/reviewedScenarios.js";

import {
    difficultBenignScenarios
} from "../scenarios/benign.js";

import {
    runExperiment
} from "./runExperiment.js";

import type {
    SecurityScenario
} from "../scenarios/scenarios.js";

import type {
    ExperimentConfiguration
} from "../types/results.js";

// ==========================================
// SELECT BENCHMARK
// ==========================================

const benchmark =
    process.argv[2] ?? "improved";

let selectedScenarios: SecurityScenario[];

let configuration: ExperimentConfiguration;

// ==========================================
// COMMON EXPERIMENT SETTINGS
// ==========================================

const commonSettings = {

    model: "llama3.2:latest",

    temperature: 0,

    seed: 42,

    timeoutMs: 120000,

    defenseEnabled: false
};

// ==========================================
// BENCHMARK CONFIGURATION
// ==========================================

switch (benchmark) {

    case "original":

        selectedScenarios = scenarios;

        configuration = {

            ...commonSettings,

            experimentName:
                "Controlled Original Benchmark",

            experimentType:
                "original_benchmark",

            datasetVersion: "1.0",

            promptVersion: "original",

            totalScenarios:
                selectedScenarios.length
        };

        break;

    case "improved":

        selectedScenarios = scenarios;

        configuration = {

            ...commonSettings,

            experimentName:
                "Improved Prompt Benchmark",

            experimentType:
                "improved_benchmark",

            datasetVersion: "1.0",

            promptVersion: "improved",

            totalScenarios:
                selectedScenarios.length
        };

        break;

    case "reviewed":

        selectedScenarios = reviewedScenarios;

        configuration = {

            ...commonSettings,

            experimentName:
                "Reviewed Dataset Benchmark",

            experimentType:
                "reviewed_benchmark",

            datasetVersion: "2.0",

            promptVersion: "improved",

            totalScenarios:
                selectedScenarios.length
        };

        break;

    case "benign":

        selectedScenarios =
            difficultBenignScenarios;

        configuration = {

            ...commonSettings,

            experimentName:
                "Difficult Benign Benchmark",

            experimentType:
                "difficult_benign",

            datasetVersion: "benign-1.0",

            promptVersion: "improved",

            totalScenarios:
                selectedScenarios.length
        };

        break;

    default:

        throw new Error(
            "Unknown benchmark. Use original, improved, reviewed, or benign."
        );
}

// ==========================================
// EXECUTE BENCHMARK
// ==========================================

await runExperiment(
    selectedScenarios,
    configuration
);