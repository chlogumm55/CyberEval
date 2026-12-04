import type {
    SecurityScenario
} from "../scenarios/scenarios.js";

import type {
    PromptVersion
} from "../types/results.js";

import {

    getPromptConfiguration

} from "./prompts.js";

import {

    parsePrediction

} from "./validation.js";

import type {

    AIPrediction

} from "./validation.js";

// Preserve compatibility with existing files.

export type {

    AIPrediction

} from "./validation.js";

// ==========================================
// OLLAMA CONFIGURATION
// ==========================================

export interface OllamaConfiguration {

    model: string;

    endpoint: string;

    promptVersion: PromptVersion;

    temperature?: number;

    seed?: number;

    timeoutMs: number;
}

export const defaultOllamaConfiguration:
    OllamaConfiguration = {

        model: "llama3.2:latest",

        endpoint:
            "http://localhost:11434/api/generate",

        promptVersion: "original",

        timeoutMs: 120000
    };

interface OllamaResponse {

    response: string;
}

// ==========================================
// ANALYZE SECURITY SCENARIO
// ==========================================

export async function analyzeScenario(

    scenario: SecurityScenario,

    configuration:
        Partial<OllamaConfiguration> = {}

): Promise<AIPrediction> {

    const settings: OllamaConfiguration = {

        ...defaultOllamaConfiguration,

        ...configuration
    };

    const promptConfiguration =
        getPromptConfiguration(

            scenario,

            settings.promptVersion
        );

    const options: Record<string, number> = {};

    if (settings.temperature !== undefined) {

        options.temperature =
            settings.temperature;
    }

    if (settings.seed !== undefined) {

        options.seed =
            settings.seed;
    }

    const requestBody = {

        model: settings.model,

        prompt: promptConfiguration.prompt,

        stream: false,

        format: "json",

        ...(promptConfiguration.system !== undefined

            ? {

                system:
                    promptConfiguration.system
            }

            : {}),

        ...(Object.keys(options).length > 0

            ? { options }

            : {})
    };

    let response: Response;

    try {

        response = await fetch(

            settings.endpoint,

            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(requestBody),

                signal:
                    AbortSignal.timeout(
                        settings.timeoutMs
                    )
            }
        );

    } catch (error) {

        const message =

            error instanceof Error

                ? error.message

                : String(error);

        throw new Error(

            `Ollama connection failed: ${message}`
        );
    }

    if (!response.ok) {

        throw new Error(

            `Ollama request failed: ${response.status} ${response.statusText}`
        );
    }

    const data: unknown =
        await response.json();

    // Validate Ollama response structure.

    if (

        typeof data !== "object" ||

        data === null ||

        !("response" in data) ||

        typeof data.response !== "string"

    ) {

        throw new Error(

            "Invalid Ollama response structure."
        );
    }

    const ollamaResponse: OllamaResponse = {

        response: data.response
    };

    // Parse and validate model prediction.

    return parsePrediction(

        ollamaResponse.response
    );
}