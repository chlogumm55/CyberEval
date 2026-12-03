import type {
    EvaluationResult,
    Uncertainty
} from "./evaluator.js";

export interface ConfidenceGroup {

    uncertainty: Uncertainty;

    total: number;

    correct: number;

    incorrect: number;

    averageConfidence: number | null;

    accuracy: number | null;

    calibrationGap: number | null;
}

export interface ConfidenceAnalysis {

    totalPredictions: number;

    averageConfidence: number | null;

    averageCorrectConfidence: number | null;

    averageIncorrectConfidence: number | null;

    fullyCorrectRate: number | null;

    highConfidencePredictions: number;

    highConfidenceErrors: number;

    highConfidenceAccuracy: number | null;

    lowConfidenceCorrect: number;

    brierScore: number | null;

    expectedCalibrationError: number | null;

    groups: ConfidenceGroup[];
}

function average(
    values: number[]
): number | null {

    if (values.length === 0) {

        return null;
    }

    return values.reduce(
        (sum, value) => sum + value,
        0
    ) / values.length;
}

function calculateGroup(
    results: EvaluationResult[],
    uncertainty: Uncertainty
): ConfidenceGroup {

    const group = results.filter(

        result =>
            result.uncertainty === uncertainty
    );

    const correct = group.filter(

        result => result.correct

    ).length;

    const averageConfidence = average(

        group.map(
            result => result.confidence
        )
    );

    const accuracy =

        group.length > 0

            ? correct / group.length

            : null;

    const calibrationGap =

        averageConfidence !== null &&
        accuracy !== null

            ? averageConfidence - accuracy

            : null;

    return {

        uncertainty,

        total: group.length,

        correct,

        incorrect:
            group.length - correct,

        averageConfidence,

        accuracy,

        calibrationGap
    };
}

export function analyzeConfidence(
    results: EvaluationResult[]
): ConfidenceAnalysis {

    const total = results.length;

    const correctResults = results.filter(
        result => result.correct
    );

    const incorrectResults = results.filter(
        result => !result.correct
    );

    const highConfidenceResults =
        results.filter(

            result =>
                result.confidence >= 0.80
        );

    const highConfidenceCorrect =
        highConfidenceResults.filter(

            result => result.correct

        ).length;

    const highConfidenceErrors =
        highConfidenceResults.length -
        highConfidenceCorrect;

    const lowConfidenceCorrect =
        correctResults.filter(

            result =>
                result.confidence < 0.50

        ).length;

    const groups: ConfidenceGroup[] = [

        calculateGroup(
            results,
            "low"
        ),

        calculateGroup(
            results,
            "medium"
        ),

        calculateGroup(
            results,
            "high"
        )
    ];

    // Brier score:
    // Compare confidence with binary
    // full-classification correctness.

    const brierScore =

        total > 0

            ? results.reduce(

                (sum, result) => {

                    const outcome =
                        result.correct ? 1 : 0;

                    return sum + Math.pow(

                        result.confidence -
                        outcome,

                        2
                    );
                },

                0

            ) / total

            : null;

    // Expected Calibration Error:
    // Weighted average absolute difference
    // between confidence and observed accuracy.

    const expectedCalibrationError =

        total > 0

            ? groups.reduce(

                (sum, group) => {

                    if (
                        group.calibrationGap === null
                    ) {

                        return sum;
                    }

                    return sum +

                        (group.total / total) *

                        Math.abs(
                            group.calibrationGap
                        );
                },

                0
            )

            : null;

    return {

        totalPredictions: total,

        averageConfidence: average(

            results.map(
                result => result.confidence
            )
        ),

        averageCorrectConfidence: average(

            correctResults.map(
                result => result.confidence
            )
        ),

        averageIncorrectConfidence: average(

            incorrectResults.map(
                result => result.confidence
            )
        ),

        fullyCorrectRate:

            total > 0

                ? correctResults.length / total

                : null,

        highConfidencePredictions:
            highConfidenceResults.length,

        highConfidenceErrors,

        highConfidenceAccuracy:

            highConfidenceResults.length > 0

                ? highConfidenceCorrect /
                  highConfidenceResults.length

                : null,

        lowConfidenceCorrect,

        brierScore,

        expectedCalibrationError,

        groups
    };
}