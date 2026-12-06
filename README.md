# CyberEval

**CyberEval** is an AI cybersecurity evaluation framework for studying how effectively an AI model detects and classifies simulated cybersecurity scenarios. The project combines a TypeScript evaluation engine, structured scenario datasets with ground-truth labels, experiment exports, evaluation metrics, and a React research dashboard.

- **Live research dashboard:** https://cybereval.cgummer.workers.dev
- **GitHub repository:** https://github.com/chlogumm55/CyberEval

## Table of contents

- [Research purpose](#research-purpose)
- [Research objectives](#research-objectives)
- [Experimental design](#experimental-design)
- [Evaluation metrics](#evaluation-metrics)
- [Research dashboard](#research-dashboard)
- [Repository structure](#repository-structure)
- [Requirements](#requirements)
- [Installation and setup](#installation-and-setup)
- [Running evaluations](#running-evaluations)
- [Synchronizing dashboard data](#synchronizing-dashboard-data)
- [Running the dashboard locally](#running-the-dashboard-locally)
- [Production deployment](#production-deployment)
- [Interpreting results and limitations](#interpreting-results-and-limitations)

## Research purpose

CyberEval provides a repeatable way to evaluate AI predictions against known ground-truth classifications for simulated cybersecurity scenarios. It records whether a model identifies an attack, assigns the correct attack category, and estimates severity accurately. It also records model-reported confidence and whether evaluation or response validation failed.

The framework is intended for controlled research and comparative analysis. It is not a live intrusion-detection product, a production security control, or a replacement for independent security analysis.

## Research objectives

The project investigates the following questions:

1. **Threat detection:** How accurately does the model distinguish malicious scenarios from normal activity?
2. **Attack classification:** How accurately does it identify scenario categories such as Brute Force, Phishing, Port Scan, and Malware?
3. **Severity estimation:** How accurately does it assign the expected severity level?
4. **Adversarial robustness:** How do adversarially modified scenarios affect model performance?
5. **Defensive prompting:** How do defensive prompt instructions affect results on baseline and adversarial scenarios?
6. **Confidence reliability:** Does the model's self-reported confidence correspond to full-prediction correctness?
7. **Human oversight:** What do operational review rules flag, and how do those decisions compare with retrospective benchmark review using ground truth?

## Experimental design

The source code defines benchmark and matched-pair experiment runners.

### Benchmark experiments

`src/experiments/runBenchmark.ts` supports these benchmark selections:

| Selection  | Description                                            |
| ---------- | ------------------------------------------------------ |
| `original` | Original scenario benchmark using the original prompt. |
| `improved` | Scenario benchmark using the improved prompt.          |
| `reviewed` | Reviewed scenario dataset using the improved prompt.   |
| `benign`   | Difficult benign scenarios using the improved prompt.  |

### Matched-pair experiments

`src/experiments/runAdversarial.ts` can run four conditions over matched baseline/adversarial scenario pairs:

| Condition           | Prompt   | Defense setting |
| ------------------- | -------- | --------------- |
| `baseline`          | Improved | Disabled        |
| `adversarial`       | Improved | Disabled        |
| `defended-baseline` | Defended | Enabled         |
| `defended`          | Defended | Enabled         |

The matched-pair runner supports these adversarial technique selections: `all`, `misleading_log`, `conflicting_information`, and `prompt_injection`.

Matched-pair comparisons are meaningful when both conditions contain successful evaluations for the corresponding scenario pair. The comparison code also checks experiment configuration compatibility and matching ground-truth classifications before calculating paired changes. Scenarios without successful results under both conditions are excluded from paired accuracy comparisons.

## Evaluation metrics

The framework calculates metrics from successful scenario evaluations. Failed evaluations are tracked separately.

| Metric                     | Meaning                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Overall score              | Average scenario score across successful evaluations.                                                                               |
| Attack detection accuracy  | Proportion of evaluated scenarios with the correct attack-versus-normal decision.                                                   |
| Attack-type accuracy       | Proportion with the correct attack category.                                                                                        |
| Severity accuracy          | Proportion with the correct severity classification.                                                                                |
| Fully correct rate         | Proportion for which the complete prediction is correct.                                                                            |
| Precision                  | True positives divided by all predicted attacks.                                                                                    |
| Recall                     | True positives divided by all actual attacks.                                                                                       |
| F1 score                   | Harmonic mean of precision and recall.                                                                                              |
| False positives            | Normal scenarios incorrectly predicted as attacks.                                                                                  |
| False negatives            | Attack scenarios incorrectly predicted as normal.                                                                                   |
| Average confidence         | Mean confidence reported by the model for successful predictions.                                                                   |
| High-confidence errors     | Incorrect predictions that meet the framework's high-confidence threshold.                                                          |
| Brier score                | Mean squared difference between reported confidence and binary full-prediction correctness. Lower values indicate closer agreement. |
| Expected calibration error | Weighted difference between average confidence and observed accuracy across confidence ranges.                                      |

Some metrics are undefined when their denominator is zero; the evaluator represents those values as `null`, and the dashboard displays them as `N/A`.

## Research dashboard

The public dashboard presents saved experiment results and supports switching between experiments. It includes the following sections:

- **Overview:** Experiment selection, configuration details, archive statistics, summary metrics, and performance visualizations.
- **Experiment Comparisons:** Matched-pair comparisons between baseline, adversarial, and defended conditions, including percentage-point changes and prediction-correctness transitions.
- **Attack Categories:** Performance breakdowns for Brute Force, Phishing, Port Scan, Malware, and Normal scenarios.
- **Confidence Analysis:** Confidence distributions, confidence ranges, calibration analysis, Brier score, and high-confidence error analysis.
- **Human Oversight:** Operational and benchmark review summaries, review priorities, review coverage, and individual review records.
- **Prediction Errors:** Detection and attack-type confusion matrices, severity errors, error distributions, and searchable individual errors.
- **Scenario Results:** Individual predictions compared with ground truth, with search, filters, and pagination.
- **Failed Evaluations:** Scenario identifiers and validation or evaluation error messages for unsuccessful attempts.
- **About:** Research overview, objectives, experimental methodology, dashboard usage guidance, metric definitions, and research limitations.

**Open the live dashboard:** https://cybereval.cgummer.workers.dev

## Repository structure

```text
CyberEval/
├── src/
│   ├── ai/
│   │   ├── ollama.ts              # Ollama request and response handling
│   │   ├── prompts.ts             # Prompt configurations
│   │   └── validation.ts          # Prediction parsing and validation
│   ├── evaluation/
│   │   ├── evaluator.ts           # Ground-truth comparison
│   │   ├── metrics.ts             # Evaluation metrics
│   │   ├── confidence.ts          # Confidence analysis
│   │   ├── humanReview.ts         # Human-review rules
│   │   └── exportResults.ts       # Experiment JSON exports
│   ├── experiments/
│   │   ├── runBenchmark.ts        # Benchmark runner
│   │   ├── runAdversarial.ts      # Matched-pair experiment runner
│   │   ├── runExperiment.ts       # Shared experiment execution
│   │   ├── compareResults.ts      # Saved experiment comparisons
│   │   └── syncDashboard.ts       # Dashboard data synchronization
│   ├── scenarios/                 # Scenario datasets and validation
│   ├── types/                     # Shared TypeScript types
│   └── index.ts                   # Original evaluation entry point
├── results/
│   └── experiments/               # Saved experiment JSON files
├── dashboard/
│   ├── public/
│   │   └── data/
│   │       └── experiments.json   # Data consumed by the dashboard
│   └── src/
│       ├── components/             # Dashboard and analysis components
│       ├── types/                  # Dashboard data types
│       ├── App.tsx
│       └── App.css
├── package.json                    # Evaluation-engine dependencies
└── README.md
```
