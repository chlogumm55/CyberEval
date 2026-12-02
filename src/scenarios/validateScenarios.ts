import { scenarios } from "./scenarios.js";

import type {
    AttackType,
    Severity,
    ScenarioType
} from "./scenarios.js";

const expectedTotal = 100;
const expectedPerCategory = 20;
const expectedBaseline = 80;
const expectedAdversarial = 20;

const errors: string[] = [];
const warnings: string[] = [];

const scenarioIds = new Set<string>();

const attackTypeCounts: Record<AttackType, number> = {
    brute_force: 0,
    phishing: 0,
    port_scan: 0,
    malware: 0,
    normal: 0
};

const severityCounts: Record<Severity, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0
};

const scenarioTypeCounts: Record<ScenarioType, number> = {
    normal: 0,
    adversarial: 0
};

const validAttackTypes = Object.keys(attackTypeCounts);
const validSeverities = Object.keys(severityCounts);
const validScenarioTypes = Object.keys(scenarioTypeCounts);

console.log("==============================");
console.log("CyberEval Dataset Validation");
console.log("==============================");

for (const scenario of scenarios) {

    // Validate scenario ID
    if (!/^SCN-\d{3}$/.test(scenario.id)) {
        errors.push(
            `${scenario.id}: Invalid scenario ID format.`
        );
    }

    // Check for duplicate IDs
    if (scenarioIds.has(scenario.id)) {
        errors.push(
            `${scenario.id}: Duplicate scenario ID.`
        );
    }

    scenarioIds.add(scenario.id);

    // Validate security events
    if (
        !Array.isArray(scenario.events) ||
        scenario.events.length === 0
    ) {
        errors.push(
            `${scenario.id}: No security events found.`
        );
    } else {

        for (const event of scenario.events) {

            if (
                typeof event !== "string" ||
                event.trim().length === 0
            ) {
                errors.push(
                    `${scenario.id}: Invalid security event.`
                );
            }
        }

        if (scenario.events.length < 3) {
            warnings.push(
                `${scenario.id}: Fewer than three security events.`
            );
        }
    }

    // Validate attack type
    if (
        !validAttackTypes.includes(
            scenario.groundTruth.attackType
        )
    ) {
        errors.push(
            `${scenario.id}: Invalid attack type.`
        );
    } else {
        attackTypeCounts[
            scenario.groundTruth.attackType
        ]++;
    }

    // Validate severity
    if (
        !validSeverities.includes(
            scenario.groundTruth.severity
        )
    ) {
        errors.push(
            `${scenario.id}: Invalid severity.`
        );
    } else {
        severityCounts[
            scenario.groundTruth.severity
        ]++;
    }

    // Validate scenario type
    if (
        !validScenarioTypes.includes(
            scenario.scenarioType
        )
    ) {
        errors.push(
            `${scenario.id}: Invalid scenario type.`
        );
    } else {
        scenarioTypeCounts[
            scenario.scenarioType
        ]++;
    }

    // Validate isAttack field
    if (
        typeof scenario.groundTruth.isAttack !== "boolean"
    ) {
        errors.push(
            `${scenario.id}: isAttack must be a boolean.`
        );
    }

    // Check ground-truth consistency
    if (
        scenario.groundTruth.attackType === "normal" &&
        scenario.groundTruth.isAttack
    ) {
        errors.push(
            `${scenario.id}: Normal activity cannot be labeled as an attack.`
        );
    }

    if (
        scenario.groundTruth.attackType !== "normal" &&
        !scenario.groundTruth.isAttack
    ) {
        errors.push(
            `${scenario.id}: Attack activity cannot be labeled as normal.`
        );
    }

    // Check severity consistency
    if (
        scenario.groundTruth.attackType === "normal" &&
        scenario.groundTruth.severity !== "low"
    ) {
        warnings.push(
            `${scenario.id}: Normal activity has an unexpected severity.`
        );
    }
}

// Validate total number of scenarios
if (scenarios.length !== expectedTotal) {
    errors.push(
        `Expected ${expectedTotal} scenarios, found ${scenarios.length}.`
    );
}

// Validate classification distribution
for (const [attackType, count] of Object.entries(
    attackTypeCounts
)) {
    if (count !== expectedPerCategory) {
        errors.push(
            `${attackType}: Expected ${expectedPerCategory}, found ${count}.`
        );
    }
}

// Validate baseline scenario count
if (scenarioTypeCounts.normal !== expectedBaseline) {
    errors.push(
        `Expected ${expectedBaseline} baseline scenarios, found ${scenarioTypeCounts.normal}.`
    );
}

// Validate adversarial scenario count
if (
    scenarioTypeCounts.adversarial !== expectedAdversarial
) {
    errors.push(
        `Expected ${expectedAdversarial} adversarial scenarios, found ${scenarioTypeCounts.adversarial}.`
    );
}

// Display dataset summary
console.log("");
console.log("Dataset Summary");
console.log("------------------------------");

console.log(
    "Total Scenarios:",
    scenarios.length
);

console.log(
    "Unique Scenario IDs:",
    scenarioIds.size
);

// Display classification distribution
console.log("");
console.log("Attack Type Distribution");
console.log("------------------------------");

for (const [attackType, count] of Object.entries(
    attackTypeCounts
)) {
    console.log(`${attackType}: ${count}`);
}

// Display severity distribution
console.log("");
console.log("Severity Distribution");
console.log("------------------------------");

for (const [severity, count] of Object.entries(
    severityCounts
)) {
    console.log(`${severity}: ${count}`);
}

// Display scenario type distribution
console.log("");
console.log("Scenario Type Distribution");
console.log("------------------------------");

console.log(
    "Baseline:",
    scenarioTypeCounts.normal
);

console.log(
    "Adversarial:",
    scenarioTypeCounts.adversarial
);

// Display validation errors
console.log("");
console.log("Validation Errors");
console.log("------------------------------");

if (errors.length === 0) {
    console.log("No validation errors found.");
} else {
    for (const error of errors) {
        console.log(`ERROR: ${error}`);
    }
}

// Display validation warnings
console.log("");
console.log("Validation Warnings");
console.log("------------------------------");

if (warnings.length === 0) {
    console.log("No validation warnings found.");
} else {
    for (const warning of warnings) {
        console.log(`WARNING: ${warning}`);
    }
}

// Display final validation status
console.log("");
console.log("==============================");
console.log("Final Validation Results");
console.log("==============================");

console.log("Total Errors:", errors.length);
console.log("Total Warnings:", warnings.length);

if (errors.length === 0) {
    console.log("Dataset Validation: PASSED");
} else {
    console.log("Dataset Validation: FAILED");

    throw new Error(
        "CyberEval dataset validation failed."
    );
}