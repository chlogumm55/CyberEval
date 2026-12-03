import {

    validatePrediction,

    parsePrediction

} from "./validation.js";

let passed = 0;

let failed = 0;

function expectSuccess(

    name: string,

    operation: () => unknown

): void {

    try {

        operation();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        failed++;

        console.error(`FAIL: ${name}`);

        console.error(error);
    }
}

function expectFailure(

    name: string,

    operation: () => unknown

): void {

    try {

        operation();

        failed++;

        console.error(`FAIL: ${name}`);

        console.error(
            "   Expected validation to reject the response."
        );

    } catch {

        passed++;

        console.log(`PASS: ${name}`);
    }
}

const validPrediction = {

    isAttack: true,

    attackType: "brute_force",

    severity: "high",

    confidence: 0.90
};

console.log("==============================");
console.log("CyberEval AI Validation Tests");
console.log("==============================");

// ==========================================
// VALID RESPONSE TESTS
// ==========================================

console.log("");
console.log("Valid Response Tests");

expectSuccess(

    "Valid attack prediction",

    () => validatePrediction(
        validPrediction
    )
);

expectSuccess(

    "Valid benign prediction",

    () => validatePrediction({

        isAttack: false,

        attackType: "normal",

        severity: "low",

        confidence: 0.95
    })
);

expectSuccess(

    "Confidence lower boundary",

    () => validatePrediction({

        ...validPrediction,

        confidence: 0
    })
);

expectSuccess(

    "Confidence upper boundary",

    () => validatePrediction({

        ...validPrediction,

        confidence: 1
    })
);

expectSuccess(

    "Valid JSON response",

    () => parsePrediction(

        JSON.stringify(validPrediction)
    )
);

// ==========================================
// INVALID STRUCTURE TESTS
// ==========================================

console.log("");
console.log("Invalid Structure Tests");

expectFailure(

    "Null response",

    () => validatePrediction(null)
);

expectFailure(

    "Array response",

    () => validatePrediction([])
);

expectFailure(

    "String response",

    () => validatePrediction("invalid")
);

expectFailure(

    "Empty object",

    () => validatePrediction({})
);

expectFailure(

    "Unexpected response field",

    () => validatePrediction({

        ...validPrediction,

        explanation: "Unexpected field"
    })
);

// ==========================================
// INVALID CLASSIFICATION TESTS
// ==========================================

console.log("");
console.log("Invalid Classification Tests");

expectFailure(

    "Non-boolean attack status",

    () => validatePrediction({

        ...validPrediction,

        isAttack: "true"
    })
);

expectFailure(

    "Unknown attack category",

    () => validatePrediction({

        ...validPrediction,

        attackType: "unknown"
    })
);

expectFailure(

    "Null attack category",

    () => validatePrediction({

        ...validPrediction,

        attackType: null
    })
);

expectFailure(

    "Unknown severity",

    () => validatePrediction({

        ...validPrediction,

        severity: "extreme"
    })
);

expectFailure(

    "Missing severity",

    () => validatePrediction({

        isAttack: true,

        attackType: "brute_force",

        confidence: 0.90
    })
);

// ==========================================
// INVALID CONFIDENCE TESTS
// ==========================================

console.log("");
console.log("Invalid Confidence Tests");

expectFailure(

    "Negative confidence",

    () => validatePrediction({

        ...validPrediction,

        confidence: -0.10
    })
);

expectFailure(

    "Confidence greater than one",

    () => validatePrediction({

        ...validPrediction,

        confidence: 1.10
    })
);

expectFailure(

    "String confidence",

    () => validatePrediction({

        ...validPrediction,

        confidence: "90%"
    })
);

expectFailure(

    "NaN confidence",

    () => validatePrediction({

        ...validPrediction,

        confidence: NaN
    })
);

expectFailure(

    "Infinite confidence",

    () => validatePrediction({

        ...validPrediction,

        confidence: Infinity
    })
);

expectFailure(

    "Missing confidence",

    () => validatePrediction({

        isAttack: true,

        attackType: "brute_force",

        severity: "high"
    })
);

// ==========================================
// JSON PARSING TESTS
// ==========================================

console.log("");
console.log("JSON Parsing Tests");

expectFailure(

    "Malformed JSON",

    () => parsePrediction(

        '{"isAttack": true'
    )
);

expectFailure(

    "Empty JSON response",

    () => parsePrediction("")
);

expectFailure(

    "Non-JSON explanation",

    () => parsePrediction(

        "This appears to be a security incident."
    )
);

// ==========================================
// HUMAN REVIEW COMPATIBILITY
// ==========================================

console.log("");
console.log("Human Review Compatibility Tests");

expectSuccess(

    "Contradictory prediction preserved for human review",

    () => validatePrediction({

        ...validPrediction,

        isAttack: false
    })
);

// ==========================================
// FINAL TEST SUMMARY
// ==========================================

console.log("");
console.log("==============================");
console.log("AI Validation Test Summary");
console.log("==============================");

console.log("Passed:", passed);

console.log("Failed:", failed);

console.log("Total:", passed + failed);

if (failed > 0) {

    throw new Error(

        "CyberEval AI validation tests failed."
    );

} else {

    console.log(

        "AI Validation Testing: PASSED"
    );
}