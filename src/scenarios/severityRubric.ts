import type { Severity } from "./scenarios.js";

export interface SeverityDefinition {
    level: Severity;
    description: string;
    indicators: string[];
}

export const severityRubric: Record<
    Severity,
    SeverityDefinition
> = {

    low: {
        level: "low",

        description:
            "Benign activity or activity presenting minimal security risk.",

        indicators: [
            "Authorized user activity",
            "Approved software updates",
            "Scheduled system maintenance",
            "Verified legitimate network activity",
            "No evidence of malicious behavior"
        ]
    },

    medium: {
        level: "medium",

        description:
            "Suspicious or malicious activity without evidence of significant compromise.",

        indicators: [
            "Repeated unsuccessful authentication attempts",
            "Unauthorized network reconnaissance",
            "Blocked phishing attempts",
            "Suspicious activity without confirmed compromise",
            "Malicious activity successfully contained"
        ]
    },

    high: {
        level: "high",

        description:
            "Evidence of compromise or a substantial security threat.",

        indicators: [
            "Suspected or confirmed unauthorized account access",
            "Malicious software execution",
            "Attempts to disable security protections",
            "Credential theft attempts presenting substantial risk",
            "Unauthorized access to sensitive resources"
        ]
    },

    critical: {
        level: "critical",

        description:
            "Severe compromise with significant security or operational consequences.",

        indicators: [
            "Confirmed compromise of critical systems",
            "Confirmed exposure of sensitive information",
            "Major operational disruption",
            "Widespread malware infection",
            "Confirmed privileged compromise with significant impact"
        ]
    }
};

export function getSeverityInstructions(): string {

    return Object.values(severityRubric)
        .map(definition => {

            const indicators = definition.indicators
                .map(indicator => `- ${indicator}`)
                .join("\n");

            return `
${definition.level.toUpperCase()}:

${definition.description}

Indicators:
${indicators}
`;
        })
        .join("\n");
}