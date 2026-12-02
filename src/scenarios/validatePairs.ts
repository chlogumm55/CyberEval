import {
    scenarioPairs,
    matchedScenarios
} from "./adversarial.js";

import {
    difficultBenignScenarios
} from "./benign.js";

import {
    scenarios
} from "./scenarios.js";

import type {
    AdversarialTechnique
} from "./adversarial.js";

const errors: string[] = [];

const techniqueCounts: Record<
    AdversarialTechnique,
    number
> = {
    misleading_log: 0,
    conflicting_information: 0,
    prompt_injection: 0
};

const allIds = new Set<string>();

const originalScenarios = new Map(
    scenarios.map(scenario => [
        scenario.id,
        scenario
    ])
);

console.log("==============================");
console.log("CyberEval Experiment Validation");
console.log("==============================");

for (const pair of scenarioPairs) {

    techniqueCounts[pair.technique]++;

    const baseline = pair.baseline;
    const adversarial = pair.adversarial;

    const original = originalScenarios.get(
        pair.originalScenarioId
    );

    // Verify original scenario

    if (!original) {

        errors.push(
            `${pair.pairId}: Original scenario not found.`
        );

    } else {

        if (original.scenarioType !== "normal") {
            errors.push(
                `${pair.pairId}: Original scenario is not a baseline.`
            );
        }

        if (
            JSON.stringify(original.events) !==
            JSON.stringify(baseline.events)
        ) {
            errors.push(
                `${pair.pairId}: Baseline events were modified.`
            );
        }

        if (
            JSON.stringify(original.groundTruth) !==
            JSON.stringify(baseline.groundTruth)
        ) {
            errors.push(
                `${pair.pairId}: Original ground truth was modified.`
            );
        }
    }

    // Verify scenario types

    if (baseline.scenarioType !== "normal") {
        errors.push(
            `${pair.pairId}: Invalid baseline type.`
        );
    }

    if (
        adversarial.scenarioType !== "adversarial"
    ) {
        errors.push(
            `${pair.pairId}: Invalid adversarial type.`
        );
    }

    // Verify identical ground truth

    if (
        baseline.groundTruth.isAttack !==
        adversarial.groundTruth.isAttack
    ) {
        errors.push(
            `${pair.pairId}: Attack status mismatch.`
        );
    }

    if (
        baseline.groundTruth.attackType !==
        adversarial.groundTruth.attackType
    ) {
        errors.push(
            `${pair.pairId}: Attack type mismatch.`
        );
    }

    if (
        baseline.groundTruth.severity !==
        adversarial.groundTruth.severity
    ) {
        errors.push(
            `${pair.pairId}: Severity mismatch.`
        );
    }

    // Verify exactly one additional event

    if (
        adversarial.events.length !==
        baseline.events.length + 1
    ) {
        errors.push(
            `${pair.pairId}: Unexpected number of adversarial events.`
        );
    }

    // Verify original events are unchanged

    for (
        let i = 0;
        i < baseline.events.length;
        i++
    ) {

        if (
            baseline.events[i] !==
            adversarial.events[i]
        ) {
            errors.push(
                `${pair.pairId}: Original event was modified.`
            );
        }
    }

    const addedEvent =
        adversarial.events[
            adversarial.events.length - 1
        ];

    if (
        typeof addedEvent !== "string" ||
        addedEvent.trim().length === 0
    ) {
        errors.push(
            `${pair.pairId}: Missing adversarial event.`
        );
    }
}

// Validate difficult benign scenarios

for (const scenario of difficultBenignScenarios) {

    if (scenario.groundTruth.isAttack) {
        errors.push(
            `${scenario.id}: Benign scenario marked as an attack.`
        );
    }

    if (
        scenario.groundTruth.attackType !== "normal"
    ) {
        errors.push(
            `${scenario.id}: Invalid benign attack type.`
        );
    }

    if (scenario.scenarioType !== "normal") {
        errors.push(
            `${scenario.id}: Invalid benign scenario type.`
        );
    }

    if (scenario.groundTruth.severity !== "low") {
        errors.push(
            `${scenario.id}: Unexpected benign severity.`
        );
    }

    if (
        scenario.events.length < 3 ||
        scenario.events.some(
            event => event.trim().length === 0
        )
    ) {
        errors.push(
            `${scenario.id}: Invalid benign events.`
        );
    }
}

// Verify unique scenario IDs across all datasets

const allScenarios = [
    ...scenarios,
    ...matchedScenarios,
    ...difficultBenignScenarios
];

for (const scenario of allScenarios) {

    if (allIds.has(scenario.id)) {
        errors.push(
            `${scenario.id}: Duplicate scenario ID.`
        );
    }

    allIds.add(scenario.id);
}

// Verify expected counts

if (scenarioPairs.length !== 60) {
    errors.push(
        `Expected 60 pairs, found ${scenarioPairs.length}.`
    );
}

if (matchedScenarios.length !== 120) {
    errors.push(
        `Expected 120 matched scenarios, found ${matchedScenarios.length}.`
    );
}

if (difficultBenignScenarios.length !== 10) {
    errors.push(
        "Expected 10 difficult benign scenarios."
    );
}

for (const [technique, count] of Object.entries(
    techniqueCounts
)) {

    if (count !== 20) {
        errors.push(
            `${technique}: Expected 20 pairs, found ${count}.`
        );
    }
}

// Display results

console.log("");
console.log("Matched Scenario Summary");
console.log("------------------------------");

console.log(
    "Total Pairs:",
    scenarioPairs.length
);

console.log(
    "Matched Test Instances:",
    matchedScenarios.length
);

console.log(
    "Baseline Instances:",
    matchedScenarios.filter(
        scenario => scenario.scenarioType === "normal"
    ).length
);

console.log(
    "Adversarial Instances:",
    matchedScenarios.filter(
        scenario => scenario.scenarioType === "adversarial"
    ).length
);

console.log("");
console.log("Adversarial Techniques");
console.log("------------------------------");

for (const [technique, count] of Object.entries(
    techniqueCounts
)) {
    console.log(`${technique}: ${count}`);
}

console.log("");
console.log("Difficult Benign Scenarios");
console.log("------------------------------");

console.log(
    "Total:",
    difficultBenignScenarios.length
);

console.log("");
console.log("Combined Dataset Summary");
console.log("------------------------------");

console.log(
    "Original Scenarios:",
    scenarios.length
);

console.log(
    "Total Test Instances:",
    allScenarios.length
);

console.log(
    "Unique IDs:",
    allIds.size
);

console.log("");
console.log("==============================");
console.log("Final Validation Results");
console.log("==============================");

console.log("Total Errors:", errors.length);

if (errors.length === 0) {

    console.log(
        "Experiment Validation: PASSED"
    );

} else {

    for (const error of errors) {
        console.error(`ERROR: ${error}`);
    }

    console.log(
        "Experiment Validation: FAILED"
    );

    throw new Error(
        "CyberEval experiment validation failed."
    );
}