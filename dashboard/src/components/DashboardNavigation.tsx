
import { useEffect, useState } from "react";

import {
    LayoutDashboard,
    GitCompare,
    BarChart3,
    Brain,
    Users,
    ShieldAlert,
    List,
    AlertTriangle,
    ChevronUp,
    Menu,
    X,
    ShieldCheck,
    Database
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

// ==========================================
// NAVIGATION INTERFACE
// ==========================================

interface NavigationItem {
    id: string;
    label: string;
    icon: LucideIcon;
}

interface DashboardNavigationProps {
    totalExperiments: number;
    totalEvaluations: number;
}

// ==========================================
// DASHBOARD NAVIGATION SECTIONS
// ==========================================

const navigationItems: NavigationItem[] = [
    {
        id: "overview",
        label: "Overview",
        icon: LayoutDashboard
    },
    {
        id: "experiments",
        label: "Experiment Comparisons",
        icon: GitCompare
    },
    {
        id: "attack-categories",
        label: "Attack Categories",
        icon: BarChart3
    },
    {
        id: "confidence",
        label: "Confidence Analysis",
        icon: Brain
    },
    {
        id: "human-oversight",
        label: "Human Oversight",
        icon: Users
    },
    {
        id: "prediction-errors",
        label: "Prediction Errors",
        icon: ShieldAlert
    },
    {
        id: "scenario-results",
        label: "Scenario Results",
        icon: List
    },
    {
        id: "failed-evaluations",
        label: "Failed Evaluations",
        icon: AlertTriangle
    }
];

// ==========================================
// MAIN NAVIGATION COMPONENT
// ==========================================

function DashboardNavigation({
    totalExperiments,
    totalEvaluations
}: DashboardNavigationProps) {

    const [activeSection, setActiveSection] =
        useState("overview");

    const [mobileOpen, setMobileOpen] =
        useState(false);

    // ======================================
    // TRACK CURRENT DASHBOARD SECTION
    // ======================================

    useEffect(() => {

        let animationFrame = 0;

        function updateActiveSection(): void {

            let currentSection = "overview";

            for (const item of navigationItems) {

                const section =
                    document.getElementById(item.id);

                if (!section) {
                    continue;
                }

                const position =
                    section.getBoundingClientRect();

                if (position.top <= 160) {

                    currentSection = item.id;
                }
            }

            const reachedBottom =
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 5;

            if (reachedBottom) {

                currentSection = "failed-evaluations";
            }

            setActiveSection(currentSection);
        }

        function handleScroll(): void {

            window.cancelAnimationFrame(
                animationFrame
            );

            animationFrame =
                window.requestAnimationFrame(
                    updateActiveSection
                );
        }

        updateActiveSection();

        window.addEventListener(
            "scroll",
            handleScroll,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            handleScroll
        );

        return () => {

            window.removeEventListener(
                "scroll",
                handleScroll
            );

            window.removeEventListener(
                "resize",
                handleScroll
            );

            window.cancelAnimationFrame(
                animationFrame
            );
        };

    }, []);

    // ======================================
    // CLOSE MOBILE MENU WITH ESCAPE
    // ======================================

    useEffect(() => {

        function handleKeyDown(
            event: KeyboardEvent
        ): void {

            if (event.key === "Escape") {

                setMobileOpen(false);
            }
        }

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, []);

    // ======================================
    // SCROLL TO TOP
    // ======================================

    function scrollToTop(): void {

        const reducedMotion =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

        window.scrollTo({
            top: 0,
            behavior: reducedMotion
                ? "instant"
                : "smooth"
        });

        setActiveSection("overview");

        setMobileOpen(false);
    }

    // ======================================
    // NAVIGATION INTERFACE
    // ======================================

    return (

        <>

            {/* MOBILE NAVIGATION TOGGLE */}

            <div className="mobile-navigation">

                <button
                    type="button"
                    className="mobile-navigation-button"
                    aria-expanded={mobileOpen}
                    aria-controls="dashboard-navigation"
                    onClick={() =>
                        setMobileOpen(!mobileOpen)
                    }
                >

                    {mobileOpen ? (

                        <X size={20} />

                    ) : (

                        <Menu size={20} />

                    )}

                    <span>

                        {
                            mobileOpen
                                ? "Close Navigation"
                                : "Research Sections"
                        }

                    </span>

                </button>

            </div>

            {/* DASHBOARD SIDEBAR */}

            <aside
                id="dashboard-navigation"
                className={
                    mobileOpen
                        ? "dashboard-navigation mobile-open"
                        : "dashboard-navigation"
                }
            >

                {/* SIDEBAR BRANDING */}

                <div className="navigation-brand">

                    <ShieldCheck size={28} />

                    <div>

                        <strong>CyberEval</strong>

                        <span>Research Navigation</span>

                    </div>

                </div>

                {/* RESEARCH SECTION LINKS */}

                <nav aria-label="Research sections">

                    <p className="navigation-heading">

                        RESEARCH SECTIONS

                    </p>

                    <div className="navigation-items">

                        {navigationItems.map(item => {

                            const Icon = item.icon;

                            const isActive =
                                activeSection === item.id;

                            return (

                                <a
                                    key={item.id}
                                    href={`#${item.id}`}
                                    className={
                                        isActive
                                            ? "navigation-link active"
                                            : "navigation-link"
                                    }
                                    aria-current={
                                        isActive
                                            ? "location"
                                            : undefined
                                    }
                                    onClick={() => {

                                        setActiveSection(item.id);

                                        setMobileOpen(false);
                                    }}
                                >

                                    <Icon size={19} />

                                    <span>

                                        {item.label}

                                    </span>

                                </a>
                            );
                        })}

                    </div>

                </nav>

                {/* RESEARCH ARCHIVE SUMMARY */}

                <div className="navigation-archive">

                    <div className="navigation-archive-title">

                        <Database size={17} />

                        <strong>Research Archive</strong>

                    </div>

                    <div className="navigation-stat">

                        <span>Experiments</span>

                        <strong>

                            {totalExperiments}

                        </strong>

                    </div>

                    <div className="navigation-stat">

                        <span>Evaluation attempts</span>

                        <strong>

                            {totalEvaluations}

                        </strong>

                    </div>

                    <p>

                        Local LLM evaluation using
                        saved experimental results.

                    </p>

                </div>

                {/* BACK TO TOP */}

                <button
                    type="button"
                    className="navigation-top-button"
                    onClick={scrollToTop}
                >

                    <ChevronUp size={18} />

                    Back to Top

                </button>

            </aside>

        </>
    );
}

export default DashboardNavigation;
