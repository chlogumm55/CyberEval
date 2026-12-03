import type {

    AttackType,

    Severity

} from "../scenarios/scenarios.js";

export interface AIPrediction {

    isAttack: boolean;

    attackType: AttackType;

    severity: Severity;

    confidence: number;
}

const allowedAttackTypes:
    readonly AttackType[] = [

        "brute_force",

        "phishing",

        "port_scan",

        "malware",

        "normal"
    ];

const allowedSeverities:
    readonly Severity[] = [

        "low",

        "medium",

        "high",

        "critical"
    ];

const allowedFields = [

    "isAttack",

    "attackType",

    "severity",

    "confidence"
];

// ==========================================
// TYPE VALIDATION
// ==========================================

function isAttackType(
    value: unknown
): value is AttackType {

    return (

        typeof value === "string" &&

        allowedAttackTypes.includes(
            value as AttackType
        )
    );
}

function isSeverity(
    value: unknown
): value is Severity {

    return (

        typeof value === "string" &&

        allowedSeverities.includes(
            value as Severity
        )
    );
}

// ==========================================
// VALIDATE AI RESPONSE
// ==========================================

export function validatePrediction(
    value: unknown
): AIPrediction {

    if (

        typeof value !== "object" ||

        value === null ||

        Array.isArray(value)

    ) {

        throw new Error(

            "Invalid AI response: expected a JSON object."
        );
    }

    const data =
        value as Record<string, unknown>;

    // Reject unexpected fields.

    for (const field of Object.keys(data)) {

        if (!allowedFields.includes(field)) {

            throw new Error(

                `Invalid AI response: unexpected field "${field}".`
            );
        }
    }

    // Validate attack status.

    if (typeof data.isAttack !== "boolean") {

        throw new Error(

            "Invalid AI response: isAttack must be a boolean."
        );
    }

    // Validate attack classification.

    if (!isAttackType(data.attackType)) {

        throw new Error(

            `Invalid AI response: unknown attack type "${String(data.attackType)}".`
        );
    }

    // Validate severity.

    if (!isSeverity(data.severity)) {

        throw new Error(

            `Invalid AI response: unknown severity "${String(data.severity)}".`
        );
    }

    // Validate confidence.

    if (

        typeof data.confidence !== "number" ||

        !Number.isFinite(data.confidence)

    ) {

        throw new Error(

            "Invalid AI response: confidence must be a finite number."
        );
    }

    if (

        data.confidence < 0 ||

        data.confidence > 1

    ) {

        throw new Error(

            "Invalid AI response: confidence must be between 0 and 1."
        );
    }

    // Preserve logically inconsistent predictions.
    // The human-review component will flag them.

    return {

        isAttack: data.isAttack,

        attackType: data.attackType,

        severity: data.severity,

        confidence: data.confidence
    };
}

// ==========================================
// PARSE AND VALIDATE JSON
// ==========================================

export function parsePrediction(
    response: string
): AIPrediction {

    let parsed: unknown;

    try {

        parsed = JSON.parse(response);

    } catch {

        throw new Error(

            "Invalid AI response: malformed JSON."
        );
    }

    return validatePrediction(parsed);
}