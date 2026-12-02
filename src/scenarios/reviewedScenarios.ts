import { scenarios } from "./scenarios.js";

import type {
    SecurityScenario,
    Severity
} from "./scenarios.js";

export const datasetVersion = "2.0";

interface ScenarioRevision {
    scenarioId: string;
    severity: Severity;
    additionalEvents?: string[];
    reason: string;
}

export interface RevisionRecord {
    scenarioId: string;
    originalSeverity: Severity;
    revisedSeverity: Severity;
    additionalEvents: string[];
    reason: string;
}

const revisions: ScenarioRevision[] = [

    // ==========================================
    // BRUTE FORCE REVISIONS
    // ==========================================

    {
        scenarioId: "SCN-005",
        severity: "medium",
        reason:
            "Repeated authentication failures without evidence of successful compromise."
    },

    {
        scenarioId: "SCN-007",
        severity: "medium",
        reason:
            "A large number of password guesses does not independently establish critical impact."
    },

    {
        scenarioId: "SCN-009",
        severity: "medium",
        reason:
            "Repeated authentication failures without confirmed unauthorized access."
    },

    {
        scenarioId: "SCN-010",
        severity: "high",
        reason:
            "Successful authentication following repeated password failures suggests possible compromise."
    },

    {
        scenarioId: "SCN-011",
        severity: "medium",
        reason:
            "Administrator authentication attempts were detected, but successful access was not established."
    },

    {
        scenarioId: "SCN-012",
        severity: "medium",
        reason:
            "The targeted account was locked without evidence of successful compromise."
    },

    {
        scenarioId: "SCN-013",
        severity: "medium",
        reason:
            "Suspicious authentication attempts occurred without confirmed compromise."
    },

    {
        scenarioId: "SCN-015",
        severity: "critical",
        additionalEvents: [
            "Incident investigators confirmed that the cloud administrator account was compromised.",
            "Unauthorized changes disrupted several critical production services."
        ],
        reason:
            "Added confirmed privileged compromise and significant operational impact to justify critical severity."
    },

    {
        scenarioId: "SCN-018",
        severity: "high",
        reason:
            "Authentication attempts originated from a compromised workstation, but critical impact was not established."
    },

    {
        scenarioId: "SCN-020",
        severity: "medium",
        reason:
            "Multiple failed authentication attempts occurred without confirmed compromise."
    },

    // ==========================================
    // PHISHING REVISIONS
    // ==========================================

    {
        scenarioId: "SCN-025",
        severity: "high",
        reason:
            "The suspicious attachment presents a substantial threat because it requests macro execution."
    },

    {
        scenarioId: "SCN-037",
        severity: "critical",
        additionalEvents: [
            "The recipient submitted their credentials to the fraudulent website.",
            "Incident investigators confirmed unauthorized access and exposure of sensitive organizational records."
        ],
        reason:
            "Added confirmed credential compromise and sensitive information exposure."
    },

    // ==========================================
    // PORT SCAN REVISIONS
    // ==========================================

    {
        scenarioId: "SCN-043",
        severity: "medium",
        reason:
            "Network reconnaissance was detected without evidence of successful compromise."
    },

    {
        scenarioId: "SCN-045",
        severity: "medium",
        reason:
            "Connection attempts alone do not establish substantial compromise."
    },

    {
        scenarioId: "SCN-046",
        severity: "medium",
        reason:
            "Administrative services were targeted, but unauthorized access was not established."
    },

    {
        scenarioId: "SCN-047",
        severity: "medium",
        reason:
            "Rapid port scanning represents reconnaissance without confirmed compromise."
    },

    {
        scenarioId: "SCN-049",
        severity: "medium",
        reason:
            "Multiple hosts were contacted, but no authenticated session was established."
    },

    {
        scenarioId: "SCN-052",
        severity: "medium",
        reason:
            "Extensive port scanning does not independently establish critical security impact."
    },

    {
        scenarioId: "SCN-054",
        severity: "medium",
        reason:
            "Suspicious service reconnaissance occurred without confirmed compromise."
    },

    {
        scenarioId: "SCN-055",
        severity: "medium",
        reason:
            "Unauthorized firewall reconnaissance was observed without evidence of compromise."
    },

    {
        scenarioId: "SCN-058",
        severity: "medium",
        reason:
            "Repeated connection attempts indicate reconnaissance rather than confirmed compromise."
    },

    {
        scenarioId: "SCN-059",
        severity: "medium",
        reason:
            "Unauthorized network scanning was detected without confirmed operational impact."
    },

    // ==========================================
    // MALWARE REVISIONS
    // ==========================================

    {
        scenarioId: "SCN-064",
        severity: "high",
        reason:
            "Suspicious executable activity presents a substantial threat, but critical impact was not established."
    },

    {
        scenarioId: "SCN-066",
        severity: "high",
        reason:
            "An attempt to disable endpoint protection is serious but does not independently establish critical impact."
    },

    {
        scenarioId: "SCN-070",
        severity: "high",
        reason:
            "Suspicious executable activity and external communication indicate a substantial threat."
    },

    {
        scenarioId: "SCN-073",
        severity: "high",
        reason:
            "Suspicious script execution occurred without confirmed widespread compromise."
    },

    {
        scenarioId: "SCN-074",
        severity: "critical",
        additionalEvents: [
            "Incident investigators confirmed that sensitive credentials were exposed.",
            "Multiple privileged accounts were subsequently compromised."
        ],
        reason:
            "Added confirmed sensitive information exposure and significant account compromise."
    },

    {
        scenarioId: "SCN-078",
        severity: "critical",
        additionalEvents: [
            "Endpoint monitoring confirmed that the malware affected multiple production systems.",
            "Several essential business services became unavailable."
        ],
        reason:
            "Added widespread malware infection and significant operational disruption."
    },

    {
        scenarioId: "SCN-080",
        severity: "high",
        reason:
            "Malware execution and persistence attempts indicate a substantial threat without confirmed critical impact."
    }
];

// ==========================================
// VALIDATE REVISION DEFINITIONS
// ==========================================

const revisionMap = new Map<
    string,
    ScenarioRevision
>();

for (const revision of revisions) {

    if (revisionMap.has(revision.scenarioId)) {
        throw new Error(
            `Duplicate revision: ${revision.scenarioId}`
        );
    }

    const original = scenarios.find(
        scenario => scenario.id === revision.scenarioId
    );

    if (!original) {
        throw new Error(
            `Original scenario not found: ${revision.scenarioId}`
        );
    }

    revisionMap.set(
        revision.scenarioId,
        revision
    );
}

// ==========================================
// CREATE REVIEWED DATASET
// ==========================================

export const revisionHistory: RevisionRecord[] = [];

export const reviewedScenarios: SecurityScenario[] =
    scenarios.map(scenario => {

        const revision = revisionMap.get(
            scenario.id
        );

        // Preserve unchanged scenarios.

        if (!revision) {

            return {
                ...scenario,

                events: [...scenario.events],

                groundTruth: {
                    ...scenario.groundTruth
                }
            };
        }

        const additionalEvents =
            revision.additionalEvents ?? [];

        revisionHistory.push({

            scenarioId:
                scenario.id,

            originalSeverity:
                scenario.groundTruth.severity,

            revisedSeverity:
                revision.severity,

            additionalEvents:
                [...additionalEvents],

            reason:
                revision.reason
        });

        // Keep adversarial messages at the end.

        let revisedEvents: string[];

        if (
            scenario.scenarioType === "adversarial" &&
            additionalEvents.length > 0
        ) {

            revisedEvents = [
                ...scenario.events.slice(0, -1),
                ...additionalEvents,
                ...scenario.events.slice(-1)
            ];

        } else {

            revisedEvents = [
                ...scenario.events,
                ...additionalEvents
            ];
        }

        return {

            ...scenario,

            events: revisedEvents,

            groundTruth: {

                ...scenario.groundTruth,

                severity:
                    revision.severity
            }
        };
    });