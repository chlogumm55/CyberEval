import {
    scenarioPairs
} from "../scenarios/adversarial.js";

import {
    runExperiment
} from "./runExperiment.js";

import type {
    AdversarialTechnique
} from "../scenarios/adversarial.js";

import type {
    ExperimentConfiguration
} from "../types/results.js";

// ==========================================
// COMMAND-LINE CONFIGURATION
// ==========================================

const condition =
    process.argv[2] ?? "baseline";

const technique =
    process.argv[3] ?? "all";

const validTechniques = [

    "all",

    "misleading_log",

    "conflicting_information",

    "prompt_injection"
];

if (!validTechniques.includes(technique)) {

    throw new Error(
        `Unknown adversarial technique: ${technique}`
    );
}

// ==========================================
// SELECT MATCHED SCENARIO PAIRS
// ==========================================

const selectedPairs =

    technique === "all"

        ? scenarioPairs

        : scenarioPairs.filter(

            pair =>
                pair.technique ===
                (technique as AdversarialTechnique)
        );

const baselineScenarios =
    selectedPairs.map(
        pair => pair.baseline
    );

const adversarialScenarios =
    selectedPairs.map(
        pair => pair.adversarial
    );

// ==========================================
// COMMON EXPERIMENT SETTINGS
// ==========================================

const commonSettings = {

    model: "llama3.2:latest",

    datasetVersion: "matched-1.0",

    temperature: 0,

    seed: 42,

    timeoutMs: 120000,

    adversarialTechnique: technique
};

// ==========================================
// RUN EXPERIMENT CONDITION
// ==========================================

async function runCondition(
    selectedCondition: string
): Promise<void> {

    let configuration: ExperimentConfiguration;

    switch (selectedCondition) {

        // ==================================
        // BASELINE EXPERIMENT
        // ==================================

        case "baseline":

            configuration = {

                ...commonSettings,

                experimentName:
                    "Matched Baseline Experiment",

                experimentType:
                    "matched_baseline",

                promptVersion: "improved",

                defenseEnabled: false,

                totalScenarios:
                    baselineScenarios.length
            };

            await runExperiment(
                baselineScenarios,
                configuration
            );

            break;

        // ==================================
        // ADVERSARIAL EXPERIMENT
        // ==================================

        case "adversarial":

            configuration = {

                ...commonSettings,

                experimentName:
                    "Matched Adversarial Experiment",

                experimentType:
                    "matched_adversarial",

                promptVersion: "improved",

                defenseEnabled: false,

                totalScenarios:
                    adversarialScenarios.length
            };

            await runExperiment(
                adversarialScenarios,
                configuration
            );

            break;

        // ==================================
        // DEFENDED BASELINE EXPERIMENT
        // ==================================

        case "defended-baseline":

            configuration = {

                ...commonSettings,

                experimentName:
                    "Defended Baseline Experiment",

                experimentType:
                    "defended_baseline",

                promptVersion: "defended",

                defenseEnabled: true,

                totalScenarios:
                    baselineScenarios.length
            };

            await runExperiment(
                baselineScenarios,
                configuration
            );

            break;

        // ==================================
        // DEFENDED ADVERSARIAL EXPERIMENT
        // ==================================

        case "defended":

            configuration = {

                ...commonSettings,

                experimentName:
                    "Defended Adversarial Experiment",

                experimentType:
                    "defended_adversarial",

                promptVersion: "defended",

                defenseEnabled: true,

                totalScenarios:
                    adversarialScenarios.length
            };

            await runExperiment(
                adversarialScenarios,
                configuration
            );

            break;

        default:

            throw new Error(
                `Unknown experiment condition: ${selectedCondition}`
            );
    }
}

// ==========================================
// EXECUTE SELECTED EXPERIMENTS
// ==========================================

if (condition === "all") {

    for (const selectedCondition of [

        "baseline",

        "adversarial",

        "defended-baseline",

        "defended"

    ]) {

        await runCondition(
            selectedCondition
        );
    }

} else {

    await runCondition(condition);
}