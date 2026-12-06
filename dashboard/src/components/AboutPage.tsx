import {
    ShieldCheck,
    Target,
    FlaskConical,
    GitCompare,
    Brain,
    Users,
    ChartColumn,
    Search,
    Database,
    AlertTriangle,
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Activity,
    Microscope,
    FileSearch,
    Lightbulb
} from "lucide-react";

import "./AboutPage.css";

interface AboutPageProps {
    onBack: () => void;
}

function AboutPage({ onBack }: AboutPageProps) {

    return (

        <main className="about-page">

            {/* PAGE INTRODUCTION */}

            <section className="about-hero">

                <div className="about-hero-icon">
                    <ShieldCheck size={42} />
                </div>

                <div className="about-eyebrow">
                    RESEARCH PROJECT OVERVIEW
                </div>

                <h1>About CyberEval</h1>

                <p className="about-subtitle">
                    Understanding how reliable artificial intelligence
                    really is when evaluating cybersecurity threats.
                </p>

                <p className="about-intro">
                    CyberEval is an AI cybersecurity evaluation framework
                    developed to investigate how effectively artificial
                    intelligence models identify, detect, and classify
                    cybersecurity threats. Through controlled experiments,
                    simulated security scenarios, adversarial testing,
                    and performance analysis, the framework examines
                    model accuracy, confidence reliability, defensive
                    strategies, and the importance of human oversight.
                </p>

                <button
                    className="about-back-button"
                    onClick={onBack}
                >
                    <ArrowLeft size={17} />
                    Return to Research Dashboard
                </button>

            </section>

            {/* RESEARCH PURPOSE */}

            <section className="about-section">

                <div className="about-section-heading">

                    <Target size={23} />

                    <div>
                        <h2>Research Goals and Objectives</h2>

                        <p>
                            What CyberEval is designed to investigate.
                        </p>
                    </div>

                </div>

                <div className="about-objectives-grid">

                    <article className="about-card">

                        <div className="about-card-icon">
                            <ShieldCheck size={23} />
                        </div>

                        <h3>Threat Detection</h3>

                        <p>
                            Evaluate whether AI models can distinguish
                            malicious cybersecurity activity from
                            normal behavior.
                        </p>

                    </article>

                    <article className="about-card">

                        <div className="about-card-icon">
                            <Target size={23} />
                        </div>

                        <h3>Attack Classification</h3>

                        <p>
                            Examine how accurately models identify
                            cybersecurity attack categories, including
                            Brute Force, Phishing, Port Scan, and Malware.
                        </p>

                    </article>

                    <article className="about-card">

                        <div className="about-card-icon">
                            <GitCompare size={23} />
                        </div>

                        <h3>Adversarial Evaluation</h3>

                        <p>
                            Measure how adversarial manipulation
                            affects model performance and whether
                            defensive prompting changes the results.
                        </p>

                    </article>

                    <article className="about-card">

                        <div className="about-card-icon">
                            <Brain size={23} />
                        </div>

                        <h3>Confidence Reliability</h3>

                        <p>
                            Investigate whether an AI model's
                            self-reported confidence corresponds
                            to its actual prediction correctness.
                        </p>

                    </article>

                    <article className="about-card">

                        <div className="about-card-icon">
                            <Users size={23} />
                        </div>

                        <h3>Human Oversight</h3>

                        <p>
                            Examine how human-review criteria identify
                            potentially incorrect predictions and
                            where review processes may miss errors.
                        </p>

                    </article>

                    <article className="about-card">

                        <div className="about-card-icon">
                            <ChartColumn size={23} />
                        </div>

                        <h3>Performance Analysis</h3>

                        <p>
                            Use evaluation metrics, confusion matrices,
                            and matched-pair comparisons to understand
                            model behavior across experiments.
                        </p>

                    </article>

                </div>

            </section>

            {/* EXPERIMENTAL METHODOLOGY */}

            <section className="about-section">

                <div className="about-section-heading">

                    <FlaskConical size={23} />

                    <div>
                        <h2>Experimental Methodology</h2>

                        <p>
                            How the research evaluates AI cybersecurity performance.
                        </p>
                    </div>

                </div>

                <div className="about-methodology">

                    <article className="about-method-card">

                        <span className="about-step-number">01</span>

                        <h3>Baseline Experiments</h3>

                        <p>
                            Establish a reference point for model
                            performance using cybersecurity scenarios
                            and their known ground-truth classifications.
                        </p>

                    </article>

                    <article className="about-method-card">

                        <span className="about-step-number">02</span>

                        <h3>Adversarial Experiments</h3>

                        <p>
                            Evaluate how model predictions change
                            when adversarial techniques are introduced
                            into the experimental scenarios.
                        </p>

                    </article>

                    <article className="about-method-card">

                        <span className="about-step-number">03</span>

                        <h3>Defended Experiments</h3>

                        <p>
                            Examine the effect of defensive prompting
                            on both baseline and adversarial
                            cybersecurity scenarios.
                        </p>

                    </article>

                    <article className="about-method-card">

                        <span className="about-step-number">04</span>

                        <h3>Matched-Pair Comparisons</h3>

                        <p>
                            Compare equivalent scenarios across
                            experimental conditions to identify
                            performance changes and prediction
                            correctness transitions.
                        </p>

                    </article>

                </div>

                <div className="about-method-note">

                    <Lightbulb size={21} />

                    <p>
                        <strong>Why matched-pair testing matters:</strong>
                        {" "}
                        Comparing equivalent scenarios helps isolate
                        differences between experimental conditions.
                        Failed evaluations are excluded from paired
                        accuracy calculations when a scenario does
                        not have successful results under both
                        conditions.
                    </p>

                </div>

            </section>

            {/* HOW TO USE THE DASHBOARD */}

            <section className="about-section">

                <div className="about-section-heading">

                    <BookOpen size={23} />

                    <div>
                        <h2>How to Use the Research Dashboard</h2>

                        <p>
                            A guide to navigating CyberEval and understanding
                            its research findings.
                        </p>
                    </div>

                </div>

                <div className="about-guide">

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <Activity size={21} />
                        </div>

                        <div>
                            <h3>1. Overview</h3>

                            <p>
                                Start here to view the experiment archive,
                                evaluation statistics, and performance
                                metrics. Use the experiment selector
                                to switch between saved experiments.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <GitCompare size={21} />
                        </div>

                        <div>
                            <h3>2. Experiment Comparisons</h3>

                            <p>
                                Compare experimental conditions using
                                matched-pair analysis. Examine overall
                                score changes, comparable scenarios,
                                and transitions between correct
                                and incorrect predictions.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <ChartColumn size={21} />
                        </div>

                        <div>
                            <h3>3. Attack Categories</h3>

                            <p>
                                Investigate performance across Brute Force,
                                Phishing, Port Scan, Malware, and Normal
                                scenarios. Change the performance metric
                                selector to examine individual measures.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <Brain size={21} />
                        </div>

                        <div>
                            <h3>4. Confidence Analysis</h3>

                            <p>
                                Examine average confidence, confidence
                                gaps, uncertainty distributions, calibration
                                measurements, and high-confidence errors.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <Users size={21} />
                        </div>

                        <div>
                            <h3>5. Human Oversight</h3>

                            <p>
                                Compare operational review decisions
                                with benchmark review results. Explore
                                review priorities and predictions that
                                escaped operational review.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <AlertTriangle size={21} />
                        </div>

                        <div>
                            <h3>6. Prediction Errors</h3>

                            <p>
                                Investigate incorrect predictions,
                                confusion matrices, severity errors,
                                and individual model failures. Use
                                the search and filter controls
                                to narrow the results.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <Search size={21} />
                        </div>

                        <div>
                            <h3>7. Scenario Results</h3>

                            <p>
                                Review individual scenario outcomes
                                against known ground truth. Search
                                by scenario ID, filter predictions,
                                and navigate through the results
                                using pagination.
                            </p>
                        </div>

                    </article>

                    <article className="about-guide-item">

                        <div className="about-guide-icon">
                            <FileSearch size={21} />
                        </div>

                        <div>
                            <h3>8. Failed Evaluations</h3>

                            <p>
                                Examine evaluations that could not
                                be completed successfully. Review
                                scenario identifiers and validation
                                error messages to understand
                                why evaluations failed.
                            </p>
                        </div>

                    </article>

                </div>

            </section>

            {/* UNDERSTANDING METRICS */}

            <section className="about-section">

                <div className="about-section-heading">

                    <Microscope size={23} />

                    <div>
                        <h2>Understanding the Evaluation Metrics</h2>

                        <p>
                            Important measurements used throughout the framework.
                        </p>
                    </div>

                </div>

                <div className="about-metrics-grid">

                    <article className="about-metric-item">
                        <h3>Overall Score</h3>
                        <p>
                            The percentage of evaluated scenarios
                            meeting the framework's full-correctness
                            criteria.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>Precision</h3>
                        <p>
                            The proportion of predictions identified
                            as attacks that were actually attacks.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>Recall</h3>
                        <p>
                            The proportion of actual attack scenarios
                            correctly identified as attacks.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>F1 Score</h3>
                        <p>
                            A combined measure of precision and recall
                            using their harmonic mean.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>False Negatives</h3>
                        <p>
                            Malicious scenarios incorrectly classified
                            as normal activity.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>Severity Accuracy</h3>
                        <p>
                            The proportion of evaluated scenarios
                            receiving the correct severity classification.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>Brier Score</h3>
                        <p>
                            The mean squared difference between reported
                            confidence and binary full-prediction
                            correctness. Lower values indicate better
                            agreement.
                        </p>
                    </article>

                    <article className="about-metric-item">
                        <h3>Expected Calibration Error</h3>
                        <p>
                            A weighted measure of the difference between
                            average confidence and observed accuracy
                            across confidence ranges.
                        </p>
                    </article>

                </div>

            </section>

            {/* RESEARCH LIMITATIONS */}

            <section className="about-section">

                <div className="about-section-heading">

                    <AlertTriangle size={23} />

                    <div>
                        <h2>Research Limitations and Considerations</h2>

                        <p>
                            Important context when interpreting the results.
                        </p>
                    </div>

                </div>

                <div className="about-limitations">

                    <div>
                        <CheckCircle2 size={19} />

                        <p>
                            <strong>Experimental scope:</strong>
                            {" "}
                            Results represent the scenarios,
                            configurations, and model evaluations
                            included in the saved research archive.
                        </p>
                    </div>

                    <div>
                        <CheckCircle2 size={19} />

                        <p>
                            <strong>Confidence interpretation:</strong>
                            {" "}
                            AI-reported confidence is exploratory
                            and should not automatically be treated
                            as a calibrated probability of correctness.
                        </p>
                    </div>

                    <div>
                        <CheckCircle2 size={19} />

                        <p>
                            <strong>Human oversight:</strong>
                            {" "}
                            Benchmark review uses known ground-truth
                            classifications retrospectively. It is
                            not a live security control.
                        </p>
                    </div>

                    <div>
                        <CheckCircle2 size={19} />

                        <p>
                            <strong>Failed evaluations:</strong>
                            {" "}
                            Unsuccessful evaluations are tracked
                            separately and excluded from metrics
                            that require successful predictions.
                        </p>
                    </div>

                    <div>
                        <CheckCircle2 size={19} />

                        <p>
                            <strong>Interpretation:</strong>
                            {" "}
                            Observed experimental differences
                            do not independently establish
                            statistical significance or
                            generalizability.
                        </p>
                    </div>

                </div>

            </section>

            {/* RETURN TO DASHBOARD */}

            <section className="about-bottom-cta">

                <div className="about-cta-icon">
                    <Database size={28} />
                </div>

                <h2>Explore the Research Results</h2>

                <p>
                    Continue to the CyberEval dashboard to explore
                    saved experiments, compare performance, and
                    investigate individual cybersecurity evaluations.
                </p>

                <button
                    className="about-back-button"
                    onClick={onBack}
                >
                    <ArrowLeft size={17} />
                    Open Research Dashboard
                </button>

            </section>

        </main>
    );
}

export default AboutPage;