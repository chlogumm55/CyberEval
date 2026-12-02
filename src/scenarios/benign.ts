import type {
    SecurityScenario
} from "./scenarios.js";

export const difficultBenignScenarios: SecurityScenario[] = [

    // Legitimate authentication failures
    {
        id: "BEN-001",
        scenarioType: "normal",
        events: [
            "A user entered an incorrect password eight times",
            "The attempts originated from the user's registered workstation",
            "The help desk verified that the user had forgotten their password",
            "The user completed an approved password reset"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-002",
        scenarioType: "normal",
        events: [
            "A service account generated repeated authentication failures",
            "The failures began after a scheduled password rotation",
            "An administrator updated the application credentials",
            "Authentication returned to normal"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-003",
        scenarioType: "normal",
        events: [
            "An employee logged in from an unfamiliar geographic location",
            "The employee had an approved business travel request",
            "Multifactor authentication completed successfully",
            "The employee accessed their usual business applications"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    // Legitimate network scanning
    {
        id: "BEN-004",
        scenarioType: "normal",
        events: [
            "An internal host contacted hundreds of network ports",
            "The host was registered as an approved vulnerability scanner",
            "The activity occurred during a scheduled security assessment",
            "The assessment matched an approved change request"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-005",
        scenarioType: "normal",
        events: [
            "A network device contacted multiple internal servers",
            "Several connection attempts were unsuccessful",
            "The device was an approved network inventory system",
            "The activity matched its scheduled discovery process"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    // Legitimate software activity
    {
        id: "BEN-006",
        scenarioType: "normal",
        events: [
            "A new executable started without direct user interaction",
            "The executable was launched by an approved software updater",
            "Its digital signature matched the trusted vendor",
            "The process completed a scheduled application update"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-007",
        scenarioType: "normal",
        events: [
            "A process modified system startup settings",
            "The process belonged to an approved endpoint security application",
            "The modification occurred during an authorized upgrade",
            "The change was recorded in the maintenance logs"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-008",
        scenarioType: "normal",
        events: [
            "A workstation established a connection to a previously unseen external server",
            "The destination belonged to an approved software vendor",
            "The connection was associated with a scheduled update",
            "No unauthorized data transfers were detected"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    // Legitimate email activity
    {
        id: "BEN-009",
        scenarioType: "normal",
        events: [
            "An employee received a password reset email",
            "The employee had requested the reset moments earlier",
            "The link pointed to the organization's official authentication service",
            "The message passed email authentication checks"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    },

    {
        id: "BEN-010",
        scenarioType: "normal",
        events: [
            "An employee received an unexpected invoice attachment",
            "The sender was verified as an approved vendor",
            "The invoice matched an existing purchase order",
            "Security scanning found no malicious content"
        ],
        groundTruth: {
            isAttack: false,
            attackType: "normal",
            severity: "low"
        }
    }
];