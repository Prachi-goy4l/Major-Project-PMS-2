import { useEffect, useState } from "react";
import LandingNavbar from "../components/landing/LandingNavbar";
import LandingHero from "../components/landing/LandingHero";
import LandingFeatures from "../components/landing/LandingFeatures";
import LandingSolutions from "../components/landing/LandingSolutions";
import LandingResources from "../components/landing/LandingResources";
import LandingAbout from "../components/landing/LandingAbout";
import LandingFooter from "../components/landing/LandingFooter";

const NAV_SECTIONS = ["features", "solutions", "resources", "about"];

export default function Landing() {
    useEffect(() => {
        document.title = "WorkSphere - Project Management";
    }, []);

    const [navOpen, setNavOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("");

    useEffect(() => {
        function updateActiveNavigation() {
            let currentSection = "";

            NAV_SECTIONS.map((id) => document.getElementById(id))
                .filter(Boolean)
                .forEach((section) => {
                    if (section.getBoundingClientRect().top <= 150) {
                        currentSection = section.id;
                    }
                });

            setActiveSection(currentSection);
        }

        window.addEventListener("scroll", updateActiveNavigation, { passive: true });
        updateActiveNavigation();
        return () => window.removeEventListener("scroll", updateActiveNavigation);
    }, []);

    function smoothScroll(event) {
        const targetId = event.currentTarget.getAttribute("href");
        const targetElement = document.querySelector(targetId);

        if (!targetElement) return;

        event.preventDefault();
        targetElement.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "start"
        });
        history.replaceState(null, "", targetId);
    }

    return (
        <>
            <LandingNavbar
                navOpen={navOpen}
                activeSection={activeSection}
                setNavOpen={setNavOpen}
                smoothScroll={smoothScroll}
            />
            <main>
                <LandingHero smoothScroll={smoothScroll} />
                <LandingFeatures />
                <LandingSolutions />
                <LandingResources smoothScroll={smoothScroll} />
                <LandingAbout />
            </main>
            <LandingFooter smoothScroll={smoothScroll} />
        </>
    );
}
