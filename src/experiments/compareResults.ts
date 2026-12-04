import {
    readdir,
    readFile
} from "node:fs/promises";

import {
    join
} from "node:path";

import {
    formatPercentage
} from "../evaluation/metrics.js";

import type {
    ExperimentResults,
    ExperimentType
} from "../types/results.js";

const directory =
    join("results", "experiments");

const files = await readdir(directory);

const experiments: ExperimentResults[] = [];

for (const file of files) {

    if (!file.endsWith(".json")) {
        continue;
    }

    const content = await readFile(

        join(directory, file),

        "utf8"
    );

    const experiment =
        JSON.parse(content) as ExperimentResults;

    experiments.push(experiment);
}

experiments.sort(

    (a, b) =>
        b.completedAt.localeCompare(
            a.completedAt
        )
);

console.log("==============================");
console.log("CyberEval Experiment Comparison");
console.log("==============================");

console.log(
    "Saved Experiments:",
    experiments.length
);

console.table(

    experiments.map(experiment => ({

        Experiment:
            experiment.configuration.experimentType,

        Dataset:
            experiment.configuration.datasetVersion,

        Prompt:
            experiment.configuration.promptVersion,

        Evaluated:
            experiment.metrics.evaluatedScenarios,

        Failed:
            experiment.metrics.failedScenarios,

        Overall:
            formatPercentage(
                experiment.metrics.overallScore
            ),

        Detection:
            formatPercentage(
                experiment.metrics.attackDetectionAccuracy
            ),

        Classification:
            formatPercentage(
                experiment.metrics.attackTypeAccuracy
            ),

        Severity:
            formatPercentage(
                experiment.metrics.severityAccuracy
            ),

        "Fully Correct":
            formatPercentage(
                experiment.metrics.fullyCorrectRate
            ),

        Confidence:
            formatPercentage(
                experiment.metrics.averageConfidence
            )
    }))
);

// ==========================================
// FIND COMPARABLE EXPERIMENTS
// ==========================================

const technique =
    process.argv[2] ?? "all";

function findLatest(
    type: ExperimentType
): ExperimentResults | undefined {

    return experiments.find(

        experiment =>

            experiment.configuration.experimentType ===
            type &&

            experiment.configuration.adversarialTechnique ===
            technique
    );
}

const baseline =
    findLatest("matched_baseline");

const adversarial =
    findLatest("matched_adversarial");

const defendedBaseline =
    findLatest("defended_baseline");

const defended =
    findLatest("defended_adversarial");

// ==========================================
// VERIFY EXPERIMENT COMPATIBILITY
// ==========================================

function compatible(

    first: ExperimentResults,

    second: ExperimentResults

): boolean {

    const a = first.configuration;

    const b = second.configuration;

    return (

        a.modelDigest !== undefined &&

        a.modelDigest === b.modelDigest &&

        a.datasetVersion === b.datasetVersion &&

        a.temperature === b.temperature &&

        a.seed === b.seed &&

        a.timeoutMs === b.timeoutMs &&

        a.validationVersion === b.validationVersion &&

        a.totalScenarios === b.totalScenarios &&

        a.adversarialTechnique ===
        b.adversarialTechnique
    );
}

function difference(

    first: number | null,

    second: number | null

): string {

    if (
        first === null ||
        second === null
    ) {

        return "N/A";
    }

    const change =
        (second - first) * 100;

    return `${change >= 0 ? "+" : ""}${change.toFixed(2)} pp`;
}

// ==========================================
// MATCH SUCCESSFUL SCENARIO PAIRS
// ==========================================

function compareExperiments(

    title: string,

    first: ExperimentResults | undefined,

    second: ExperimentResults | undefined

): void {

    console.log("");
    console.log(title);
    console.log("------------------------------");

    if (!first || !second) {

        console.log(
            "Required experiments have not been completed."
        );

        return;
    }

    if (!compatible(first, second)) {

        console.log(
            "Experiments have incompatible configurations."
        );

        return;
    }

    function pairKey(id: string): string {

        return id.replace(
            /-(BASE|ADV)$/,
            ""
        );
    }

    const secondResults = new Map(

        second.results.map(result => [

            pairKey(result.scenarioId),

            result
        ])
    );

    const matched = first.results.flatMap(
        result => {

            const other = secondResults.get(
                pairKey(result.scenarioId)
            );

            if (!other) {
                return [];
            }

            if (

                result.groundTruth.isAttack !==
                other.groundTruth.isAttack ||

                result.groundTruth.attackType !==
                other.groundTruth.attackType ||

                result.groundTruth.severity !==
                other.groundTruth.severity

            ) {

                throw new Error(
                    "Matched ground-truth classifications differ."
                );
            }

            return [{
                first: result,
                second: other
            }];
        }
    );

    const total = matched.length;

    console.log(
        "Comparable Successful Pairs:",
        total
    );

    console.log(
        "Excluded Pairs:",
        first.configuration.totalScenarios - total
    );

    console.log(
        "First Experiment Failures:",
        first.metrics.failedScenarios
    );

    console.log(
        "Second Experiment Failures:",
        second.metrics.failedScenarios
    );

    if (total === 0) {

        console.log(
            "No comparable successful predictions."
        );

        return;
    }

    const firstScore = matched.reduce(

        (sum, pair) =>
            sum + pair.first.score,

        0

    ) / total;

    const secondScore = matched.reduce(

        (sum, pair) =>
            sum + pair.second.score,

        0

    ) / total;

    const firstCorrect = matched.filter(

        pair => pair.first.correct

    ).length / total;

    const secondCorrect = matched.filter(

        pair => pair.second.correct

    ).length / total;

    console.table([

        {

            Metric: "Overall Score",

            First:
                formatPercentage(firstScore),

            Second:
                formatPercentage(secondScore),

            Change:
                difference(
                    firstScore,
                    secondScore
                )
        },

        {

            Metric: "Fully Correct Rate",

            First:
                formatPercentage(firstCorrect),

            Second:
                formatPercentage(secondCorrect),

            Change:
                difference(
                    firstCorrect,
                    secondCorrect
                )
        },

        {

            Metric: "Evaluation Success Rate",

            First:
                formatPercentage(
                    first.metrics.evaluationSuccessRate
                ),

            Second:
                formatPercentage(
                    second.metrics.evaluationSuccessRate
                ),

            Change:
                difference(

                    first.metrics.evaluationSuccessRate,

                    second.metrics.evaluationSuccessRate
                )
        }
    ]);

    const degraded = matched.filter(

        pair =>
            pair.first.correct &&
            !pair.second.correct
    ).length;

    const improved = matched.filter(

        pair =>
            !pair.first.correct &&
            pair.second.correct
    ).length;

    console.log(
        "Correct to Incorrect:",
        degraded
    );

    console.log(
        "Incorrect to Correct:",
        improved
    );
}

// ==========================================
// DISPLAY CONTROLLED COMPARISONS
// ==========================================

compareExperiments(

    "Adversarial Performance Change",

    baseline,

    adversarial
);

compareExperiments(

    "Defense Performance Change",

    adversarial,

    defended
);

compareExperiments(

    "Defense Impact on Clean Scenarios",

    baseline,

    defendedBaseline
);

compareExperiments(

    "Remaining Adversarial Impact After Defense",

    defendedBaseline,

    defended
);

console.log("");
console.log("==============================");
console.log("Comparison Complete");
console.log("==============================");