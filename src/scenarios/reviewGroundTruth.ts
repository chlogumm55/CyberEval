import { scenarios } from "./scenarios.js";

import {
    severityRubric
} from "./severityRubric.js";

import type {
    Severity
} from "./scenarios.js";

interface ReviewItem {
    scenarioId: string;
    attackType: string;
    currentSeverity: Severity;
    events: string[];
    reviewReasons: string[];
}

const reviewItems: ReviewItem[] = [];

console.log("==============================");
console.log("CyberEval Ground Truth Review");
console.log("==============================");

for (const scenario of scenarios) {

    const reviewReasons: string[] = [];

    const groundTruth = scenario.groundTruth;

    // Review all critical severity labels.

    if (groundTruth.severity === "critical") {

        reviewReasons.push(
            "Verify evidence of severe compromise or significant impact."
        );
    }

    // Review high-severity reconnaissance.

    if (
        groundTruth.attackType === "port_scan" &&
        groundTruth.severity === "high"
    ) {

        reviewReasons.push(
            "Verify whether reconnaissance presents a substantial threat."
        );
    }

    // Review high-severity authentication attacks.

    if (
        groundTruth.attackType === "brute_force" &&
        groundTruth.severity === "high"
    ) {

        reviewReasons.push(
            "Verify evidence of compromise or substantial authentication risk."
        );
    }

    // Review high-severity phishing.

    if (
        groundTruth.attackType === "phishing" &&
        groundTruth.severity === "high"
    ) {

        reviewReasons.push(
            "Verify whether the phishing attempt presents substantial credential or security risk."
        );
    }

    // Check benign activity labels.

    if (
        groundTruth.attackType === "normal" &&
        groundTruth.severity !== "low"
    ) {

        reviewReasons.push(
            "Benign activity has an unexpected severity classification."
        );
    }

    // Check attack status consistency.

    if (
        groundTruth.isAttack !==
        (groundTruth.attackType !== "normal")
    ) {

        reviewReasons.push(
            "Attack status does not match the attack category."
        );
    }

    // Adversarial labels should remain based on
    // the original security situation.

    if (scenario.scenarioType === "adversarial") {

        reviewReasons.push(
            "Verify that the added adversarial event does not change the intended ground truth."
        );
    }

    if (reviewReasons.length > 0) {

        reviewItems.push({
            scenarioId: scenario.id,
            attackType: groundTruth.attackType,
            currentSeverity: groundTruth.severity,
            events: [...scenario.events],
            reviewReasons
        });
    }
}

// Display severity rubric.

console.log("");
console.log("Severity Classification Rubric");
console.log("------------------------------");

for (const definition of Object.values(
    severityRubric
)) {

    console.log("");
    console.log(
        definition.level.toUpperCase()
    );

    console.log(
        definition.description
    );
}

// Display scenarios requiring review.

console.log("");
console.log("Scenarios Requiring Review");
console.log("------------------------------");

for (const item of reviewItems) {

    console.log("");

    console.log(
        "Scenario:",
        item.scenarioId
    );

    console.log(
        "Attack Type:",
        item.attackType
    );

    console.log(
        "Current Severity:",
        item.currentSeverity
    );

    console.log("Security Events:");

    for (const event of item.events) {

        console.log(`   - ${event}`);
    }

    console.log("Review Reasons:");

    for (const reason of item.reviewReasons) {

        console.log(`   - ${reason}`);
    }
}

// Display review summary.

console.log("");
console.log("==============================");
console.log("Ground Truth Review Summary");
console.log("==============================");

console.log(
    "Total Scenarios:",
    scenarios.length
);

console.log(
    "Scenarios Flagged for Review:",
    reviewItems.length
);

console.log(
    "Scenarios Not Flagged:",
    scenarios.length - reviewItems.length
);

console.log(
    "Ground Truth Labels Modified:",
    0
);

console.log("");

if (reviewItems.length > 0) {

    console.log(
        "Review Status: MANUAL REVIEW REQUIRED"
    );

} else {

    console.log(
        "Review Status: NO AUTOMATED FLAGS"
    );
}

console.log(
    "Automated review flags are not proof that a label is incorrect."
);