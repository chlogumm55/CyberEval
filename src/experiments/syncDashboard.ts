import {
    mkdir,
    readdir,
    readFile,
    writeFile
} from "node:fs/promises";

import {
    join
} from "node:path";

import type {
    ExperimentResults
} from "../types/results.js";

// ==========================================
// DIRECTORY CONFIGURATION
// ==========================================

const sourceDirectory = join(
    "results",
    "experiments"
);

const dashboardDirectory = join(
    "dashboard",
    "public",
    "data"
);

// ==========================================
// LOAD SAVED EXPERIMENTS
// ==========================================

async function syncDashboard(): Promise<void> {

    console.log("==============================");
    console.log("CyberEval Dashboard Data Sync");
    console.log("==============================");

    const files = await readdir(
        sourceDirectory
    );

    const experiments: ExperimentResults[] = [];

    for (const file of files) {

        if (!file.endsWith(".json")) {
            continue;
        }

        const content = await readFile(
            join(sourceDirectory, file),
            "utf8"
        );

        const experiment =
            JSON.parse(content) as ExperimentResults;

        if (
            !experiment.experimentId ||
            !experiment.configuration ||
            !experiment.metrics ||
            !Array.isArray(experiment.results) ||
            !Array.isArray(experiment.failures)
        ) {

            throw new Error(
                `Invalid experiment file: ${file}`
            );
        }

        experiments.push(experiment);

        console.log(
            "Loaded:",
            experiment.configuration.experimentName
        );
    }

    if (experiments.length === 0) {

        throw new Error(
            "No saved experiments were found."
        );
    }

    // Sort newest experiments first.

    experiments.sort(
        (a, b) =>
            b.completedAt.localeCompare(
                a.completedAt
            )
    );

    // ======================================
    // CREATE DASHBOARD DATA DIRECTORY
    // ======================================

    await mkdir(
        dashboardDirectory,
        {
            recursive: true
        }
    );

    const output = {

        schemaVersion: "1.0",

        synchronizedAt:
            new Date().toISOString(),

        totalExperiments:
            experiments.length,

        experiments
    };

    const outputFile = join(
        dashboardDirectory,
        "experiments.json"
    );

    await writeFile(
        outputFile,
        JSON.stringify(output, null, 2),
        "utf8"
    );

    // ======================================
    // CALCULATE ARCHIVE STATISTICS
    // ======================================

    const totalAttempts = experiments.reduce(
        (sum, experiment) =>
            sum +
            experiment.configuration.totalScenarios,
        0
    );

    const successfulEvaluations = experiments.reduce(
        (sum, experiment) =>
            sum + experiment.results.length,
        0
    );

    const failedEvaluations = experiments.reduce(
        (sum, experiment) =>
            sum + experiment.failures.length,
        0
    );

    // ======================================
    // DISPLAY SYNCHRONIZATION SUMMARY
    // ======================================

    console.log("");
    console.log("==============================");
    console.log("Dashboard Synchronization Summary");
    console.log("==============================");

    console.log(
        "Experiments:",
        experiments.length
    );

    console.log(
        "Total Evaluation Attempts:",
        totalAttempts
    );

    console.log(
        "Successful Evaluations:",
        successfulEvaluations
    );

    console.log(
        "Failed Evaluations:",
        failedEvaluations
    );

    console.log(
        "Output File:",
        outputFile
    );

    console.log(
        "Dashboard Data Sync: SUCCESS"
    );
}

await syncDashboard();