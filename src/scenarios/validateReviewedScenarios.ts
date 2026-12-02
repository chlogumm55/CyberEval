import { scenarios } from "./scenarios.js";

import {
    reviewedScenarios,
    revisionHistory,
    datasetVersion
} from "./reviewedScenarios.js";

import type {
    Severity,
    AttackType
} from "./scenarios.js";

const errors: string[] = [];

const originalScenarios = new Map(
    scenarios.map(scenario => [
        scenario.id,
        scenario
    ])
);

const scenarioIds = new Set<string>();

const severityCounts: Record<Severity, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0
};

const attackTypeCounts: Record<AttackType, number> = {
    brute_force: 0,
    phishing: 0,
    port_scan: 0,
    malware: 0,
    normal: 0
};

let baselineCount = 0;
let adversarialCount = 0;

console.log("==============================");
console.log("CyberEval Reviewed Dataset");
console.log("==============================");

console.log("Dataset Version:", datasetVersion);

for (const scenario of reviewedScenarios) {

    const original = originalScenarios.get(
        scenario.id
    );

    if (!original) {

        errors.push(
            `${scenario.id}: Original scenario not found.`
        );

        continue;
    }

    // Check unique IDs.

    if (scenarioIds.has(scenario.id)) {

        errors.push(
            `${scenario.id}: Duplicate ID.`
        );
    }

    scenarioIds.add(scenario.id);

    // Ensure attack classifications remain unchanged.

    if (
        scenario.groundTruth.attackType !==
        original.groundTruth.attackType
    ) {

        errors.push(
            `${scenario.id}: Attack type was modified.`
        );
    }

    if (
        scenario.groundTruth.isAttack !==
        original.groundTruth.isAttack
    ) {

        errors.push(
            `${scenario.id}: Attack status was modified.`
        );
    }

    // Ensure scenario type remains unchanged.

    if (
        scenario.scenarioType !==
        original.scenarioType
    ) {

        errors.push(
            `${scenario.id}: Scenario type was modified.`
        );
    }

    // Check that original events remain present.

    for (const event of original.events) {

        if (!scenario.events.includes(event)) {

            errors.push(
                `${scenario.id}: Original event was removed.`
            );
        }
    }

    // Verify that every actual change is documented.

    const revision = revisionHistory.find(
        item => item.scenarioId === scenario.id
    );

    const severityChanged =
        scenario.groundTruth.severity !==
        original.groundTruth.severity;

    const eventsChanged =
        JSON.stringify(scenario.events) !==
        JSON.stringify(original.events);

    if (
        (severityChanged || eventsChanged) &&
        !revision
    ) {

        errors.push(
            `${scenario.id}: Undocumented revision.`
        );
    }

    // Check severity and attack category.

    if (
        !Object.hasOwn(
            severityCounts,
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

    if (
        !Object.hasOwn(
            attackTypeCounts,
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

    // Count baseline and adversarial scenarios.

    if (scenario.scenarioType === "normal") {

        baselineCount++;

    } else if (
        scenario.scenarioType === "adversarial"
    ) {

        adversarialCount++;

    } else {

        errors.push(
            `${scenario.id}: Invalid scenario type.`
        );
    }
}

// ==========================================
// VERIFY DATASET DISTRIBUTION
// ==========================================

if (reviewedScenarios.length !== 100) {

    errors.push(
        "Reviewed dataset must contain 100 scenarios."
    );
}

for (const [attackType, count] of Object.entries(
    attackTypeCounts
)) {

    if (count !== 20) {

        errors.push(
            `${attackType}: Expected 20 scenarios, found ${count}.`
        );
    }
}

if (baselineCount !== 80) {

    errors.push(
        `Expected 80 baseline scenarios, found ${baselineCount}.`
    );
}

if (adversarialCount !== 20) {

    errors.push(
        `Expected 20 adversarial scenarios, found ${adversarialCount}.`
    );
}

// Ensure all severity categories are represented.

for (const [severity, count] of Object.entries(
    severityCounts
)) {

    if (count === 0) {

        errors.push(
            `No scenarios found for severity: ${severity}.`
        );
    }
}

// ==========================================
// DISPLAY REVISION HISTORY
// ==========================================

console.log("");
console.log("Revision History");
console.log("------------------------------");

for (const revision of revisionHistory) {

    console.log("");
    console.log("Scenario:", revision.scenarioId);

    console.log(
        "Original Severity:",
        revision.originalSeverity
    );

    console.log(
        "Revised Severity:",
        revision.revisedSeverity
    );

    console.log(
        "Additional Events:",
        revision.additionalEvents.length
    );

    console.log(
        "Reason:",
        revision.reason
    );
}

// ==========================================
// DISPLAY DATASET SUMMARY
// ==========================================

console.log("");
console.log("Dataset Summary");
console.log("------------------------------");

console.log(
    "Original Scenarios:",
    scenarios.length
);

console.log(
    "Reviewed Scenarios:",
    reviewedScenarios.length
);

console.log(
    "Unique IDs:",
    scenarioIds.size
);

console.log(
    "Documented Review Records:",
    revisionHistory.length
);

console.log(
    "Severity Labels Changed:",
    revisionHistory.filter(
        revision =>
            revision.originalSeverity !==
            revision.revisedSeverity
    ).length
);

console.log(
    "Scenarios With Additional Evidence:",
    revisionHistory.filter(
        revision =>
            revision.additionalEvents.length > 0
    ).length
);

console.log("");
console.log("Attack Type Distribution");
console.log("------------------------------");

for (const [attackType, count] of Object.entries(
    attackTypeCounts
)) {

    console.log(`${attackType}: ${count}`);
}

console.log("");
console.log("Severity Distribution");
console.log("------------------------------");

for (const [severity, count] of Object.entries(
    severityCounts
)) {

    console.log(`${severity}: ${count}`);
}

console.log("");
console.log("Scenario Type Distribution");
console.log("------------------------------");

console.log("Baseline:", baselineCount);
console.log("Adversarial:", adversarialCount);

// ==========================================
// FINAL VALIDATION
// ==========================================

console.log("");
console.log("==============================");
console.log("Final Validation Results");
console.log("==============================");

console.log("Total Errors:", errors.length);

if (errors.length === 0) {

    console.log(
        "Reviewed Dataset Validation: PASSED"
    );

} else {

    for (const error of errors) {

        console.error(`ERROR: ${error}`);
    }

    console.log(
        "Reviewed Dataset Validation: FAILED"
    );

    throw new Error(
        "Reviewed dataset validation failed."
    );
}