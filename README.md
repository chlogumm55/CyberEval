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

| Selection | Description |
|---|---|
| `original` | Original scenario benchmark using the original prompt. |
| `improved` | Scenario benchmark using the improved prompt. |
| `reviewed` | Reviewed scenario dataset using the improved prompt. |
| `benign` | Difficult benign scenarios using the improved prompt. |

### Matched-pair experiments

`src/experiments/runAdversarial.ts` can run four conditions over matched baseline/adversarial scenario pairs:

| Condition | Prompt | Defense setting |
|---|---|---|
| `baseline` | Improved | Disabled |
| `adversarial` | Improved | Disabled |
| `defended-baseline` | Defended | Enabled |
| `defended` | Defended | Enabled |

The matched-pair runner supports these adversarial technique selections: `all`, `misleading_log`, `conflicting_information`, and `prompt_injection`.

Matched-pair comparisons are meaningful when both conditions contain successful evaluations for the corresponding scenario pair. The comparison code also checks experiment configuration compatibility and matching ground-truth classifications before calculating paired changes. Scenarios without successful results under both conditions are excluded from paired accuracy comparisons.

## Evaluation metrics

The framework calculates metrics from successful scenario evaluations. Failed evaluations are tracked separately.

| Metric | Meaning |
|---|---|
| Overall score | Average scenario score across successful evaluations. |
| Attack detection accuracy | Proportion of evaluated scenarios with the correct attack-versus-normal decision. |
| Attack-type accuracy | Proportion with the correct attack category. |
| Severity accuracy | Proportion with the correct severity classification. |
| Fully correct rate | Proportion for which the complete prediction is correct. |
| Precision | True positives divided by all predicted attacks. |
| Recall | True positives divided by all actual attacks. |
| F1 score | Harmonic mean of precision and recall. |
| False positives | Normal scenarios incorrectly predicted as attacks. |
| False negatives | Attack scenarios incorrectly predicted as normal. |
| Average confidence | Mean confidence reported by the model for successful predictions. |
| High-confidence errors | Incorrect predictions that meet the framework's high-confidence threshold. |
| Brier score | Mean squared difference between reported confidence and binary full-prediction correctness. Lower values indicate closer agreement. |
| Expected calibration error | Weighted difference between average confidence and observed accuracy across confidence ranges. |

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

## Requirements

- Node.js and npm.
- [Ollama](https://ollama.com/) installed and running locally for new model evaluations.
- The `llama3.2:latest` model, which is the model named in the current experiment runner configuration.
- Internet access to open the hosted dashboard. A local Ollama connection is not required just to view already-saved dashboard results.

The evaluation code uses Ollama's local generate endpoint at `http://localhost:11434/api/generate` and checks the local model list at `http://localhost:11434/api/tags`.

## Installation and setup

Run commands from the repository root unless a step says otherwise.

### 1. Clone the repository

```bash
git clone https://github.com/chlogumm55/CyberEval.git
cd CyberEval
```

### 2. Install evaluation-engine dependencies

```bash
npm install
```

The root project uses TypeScript and `tsx` to run its TypeScript entry points.

### 3. Install and prepare Ollama

Install Ollama for your operating system, start the Ollama service, and download the configured model:

```bash
ollama pull llama3.2:latest
```

Confirm that the model is available:

```bash
ollama list
```

The experiment runner verifies that the configured model is present before starting an experiment. Keep Ollama available locally while an evaluation is running.

### 4. Install dashboard dependencies

```bash
cd dashboard
npm install
cd ..
```

## Running evaluations

Run evaluation commands from the repository root.

### Original evaluation entry point

```bash
npx tsx src/index.ts
```

This runs the original scenario evaluation entry point defined in `src/index.ts`.

### Run a benchmark

```bash
npx tsx src/experiments/runBenchmark.ts improved
```

Replace `improved` with one of the supported selections:

```text
original
improved
reviewed
benign
```

Examples:

```bash
npx tsx src/experiments/runBenchmark.ts original
npx tsx src/experiments/runBenchmark.ts reviewed
npx tsx src/experiments/runBenchmark.ts benign
```

### Run matched-pair experiments

Run all four matched-pair conditions using all adversarial techniques:

```bash
npx tsx src/experiments/runAdversarial.ts all all
```

Run an individual condition:

```bash
npx tsx src/experiments/runAdversarial.ts baseline all
npx tsx src/experiments/runAdversarial.ts adversarial all
npx tsx src/experiments/runAdversarial.ts defended-baseline all
npx tsx src/experiments/runAdversarial.ts defended all
```

Select a specific technique by replacing the final `all` with one of:

```text
misleading_log
conflicting_information
prompt_injection
```

### Compare saved matched-pair results

```bash
npx tsx src/experiments/compareResults.ts
```

An optional technique argument can be supplied, for example:

```bash
npx tsx src/experiments/compareResults.ts prompt_injection
```

### Where experiment results are saved

Each completed experiment is exported as a uniquely named JSON file in:

```text
results/experiments/
```

The runner also updates:

```text
results/latest-results.json
```

The historical experiment files are retained separately so that later runs do not overwrite previous experiment records.

## Synchronizing dashboard data

The dashboard reads its saved experiment archive from:

```text
dashboard/public/data/experiments.json
```

After creating or changing experiment result files, run the synchronization script from the repository root:

```bash
npx tsx src/experiments/syncDashboard.ts
```

The script reads JSON files in `results/experiments/`, validates the basic experiment structure, sorts experiments newest first, and writes the combined dashboard data to `dashboard/public/data/experiments.json`.

Commit the updated experiment records and synchronized dashboard data when you want those results included in the repository and the next dashboard deployment.

## Running the dashboard locally

From the repository root:

```bash
cd dashboard
npm run dev
```

Vite starts the local development server. The configured development port is `5173`.

### Production build

```bash
npm run build
```

The build script runs TypeScript project compilation followed by the Vite production build. Generated files are written to `dashboard/dist/`.

### Preview the production build locally

```bash
npm run preview
```

The configured preview port is `4173`.

### Available dashboard scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run `tsc -b` and create the production build. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint against the dashboard project. |

## Production deployment

The dashboard is hosted on Cloudflare Workers at:

https://cybereval.cgummer.workers.dev

The connected GitHub repository is `chlogumm55/CyberEval`, and the production branch is `main`. The Cloudflare project configuration used for the dashboard is:

| Setting | Value |
|---|---|
| Repository | `chlogumm55/CyberEval` |
| Production branch | `main` |
| Root directory | `dashboard` |
| Build command | `npm run build` |
| Build output | `dist` |
| Deploy command | `npx wrangler deploy --assets ./dist --name cybereval` |

Cloudflare's deployment configuration must include a valid Workers compatibility date. Keep that date in the Cloudflare/Wrangler deployment configuration; Wrangler requires it when uploading a Worker.

After pushing a change to the connected production branch, check the Cloudflare deployment history and confirm that the latest deployment status is **Ready**. Then open the public URL and verify the changed page or functionality.

## Interpreting results and limitations

- **Simulated scenarios:** Results describe the scenario datasets and configurations included in the experiment archive. They should not be treated as proof of performance on all real-world network traffic or security incidents.
- **Ground truth:** Benchmark evaluation compares model output with the scenario's recorded ground-truth labels. Operational review rules are designed separately and do not use ground truth; benchmark review is a retrospective evaluation mechanism, not a live security control.
- **Confidence:** Model-reported confidence is exploratory. It is not automatically a calibrated probability that the complete prediction is correct.
- **Failed evaluations:** Failed or invalid model responses are recorded separately. Metrics that require successful predictions are calculated from successful evaluations; matched-pair accuracy comparisons exclude pairs without successful results under both conditions.
- **Comparisons:** Observed differences are descriptive results for the saved experiments. They do not by themselves establish statistical significance, causation, or generalizability.
- **Human oversight:** Review flags and priorities are analytical outputs. They do not replace qualified human review or independent security verification.

CyberEval is a research and educational evaluation framework. Do not rely on its results as the sole basis for operational cybersecurity decisions.
