"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { SplitText } from "gsap/SplitText";
import { ParticleTextEffect } from "@/components/ui/interactive-text-particle";
import { ContactForm } from "@/components/ui/contact-form";

import { Globe } from "lucide-react";
import { SiGithub, SiX, SiInstagram, SiYoutube, SiPeerlist, SiProducthunt, SiHashnode, SiDevdotto, SiMedium, SiNpm } from "@icons-pack/react-simple-icons";
import socialsData from "@/data/socials.json";

import { useMobileDetect } from "@/hooks/useMobileDetect";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, SplitText);

// "Roki Roy" transliterated into a few languages, scrambled through one after another before settling on the brand name.
const NAME_TRANSLATIONS = ["রকি রায়", "रोकी रॉय", "Роки Рой", "ロキ・ロイ", "روكي روي"];

const iconMap: Record<string, React.ReactNode> = {
    GitHub: <SiGithub size={20} />,
    X: <SiX size={20} />,
    Twitter: <SiX size={20} />,
    LinkedIn: <LinkedInIcon />,
    Instagram: <SiInstagram size={20} />,
    Freelance: <Globe className="w-5 h-5" />,
    YouTube: <SiYoutube size={20} />,
    Peerlist: <SiPeerlist size={20} />,
    ProductHunt: <SiProducthunt size={20} />,
    Hashnode: <SiHashnode size={20} />,
    DevTo: <SiDevdotto size={20} />,
    Medium: <SiMedium size={20} />,
    Npm: <SiNpm size={20} />,
};

export function Footer() {
    const currentYear = new Date().getFullYear();
    const { isMobile, isTouchDevice } = useMobileDetect();
    const brandRef = useRef<HTMLHeadingElement>(null);
    const brandTlRef = useRef<gsap.core.Timeline | null>(null);
    const brandPlayedRef = useRef(false);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Mobile-only: scrambles through the name in a few languages (2s apart), then resolves to
    // the brand name, the first time it scrolls into view.
    useEffect(() => {
        if (!(isMobile || isTouchDevice) || !brandRef.current) return;
        const el = brandRef.current;

        const ctx = gsap.context(() => {
            // Built paused; played once when the brand scrolls into view — the
            // trigger is framer-motion's onViewportEnter on the wrapper (see JSX),
            // the same viewport system the rest of this footer uses reliably.
            // (A GSAP ScrollTrigger here was unreliable: it's created only after
            // mobile detection resolves and the pinned sections above + Lenis
            // shift its position, so on first view it often never fired.)
            const tl = gsap.timeline({ paused: true });

            tl.fromTo(el, { opacity: 0 }, { opacity: 0.8, duration: 0.4 });

            NAME_TRANSLATIONS.forEach((word) => {
                tl.to(el, {
                    scrambleText: { text: word, chars: "upperAndLowerCase", speed: 0.5 },
                    duration: 0.7,
                    delay: 2,
                });
            });

            // Final reveal: real English text, chars bounce in independently.
            tl.to({}, { duration: 2 });
            tl.call(() => {
                el.textContent = "Roki Roy";
                const chars = SplitText.create(el, { type: "chars" });
                chars.chars.forEach((ch) => {
                    gsap.from(ch, {
                        y: -200,
                        opacity: 0,
                        duration: 0.8,
                        ease: "bounce.out",
                        delay: Math.random() * 0.5,
                    });
                });
            });

            brandTlRef.current = tl;
            // If the footer was already in view before this built, play now.
            if (brandPlayedRef.current) tl.play();
        });

        return () => {
            ctx.revert();
            brandTlRef.current = null;
        };
    }, [isMobile, isTouchDevice]);

    // Play the brand timeline once, whenever the wrapper enters the viewport.
    const playBrand = () => {
        if (brandPlayedRef.current) return;
        brandPlayedRef.current = true;
        brandTlRef.current?.play();
    };

    const { socialLinks, contactHeading, contactSubHeading, copyrightText } = socialsData;

    return (
        <footer className="relative pt-16 pb-16 border-t border-white/10">


            <div className="container-wide relative z-10">
                {/* Top Section - Social Links and Back to Top */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
                    {/* Social Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        {socialLinks.map((social) => (
                            <motion.a
                                key={social.name}
                                href={social.href}
                                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/10 transition-all duration-300"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label={social.name}
                                title={social.name}
                                target="_blank"
                                rel="noopener noreferrer me"
                            >
                                {iconMap[social.icon]}
                            </motion.a>
                        ))}
                    </motion.div>

                    {/* Back to Top */}
                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        onClick={scrollToTop}
                        className="flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors group"
                        aria-label="Back to top"
                    >
                        <span>Back to top</span>
                        <motion.div
                            animate={{ y: [0, -4, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-8 h-8 rounded-full border border-current flex items-center justify-center"
                        >
                            <svg
                                className="w-4 h-4 rotate-180"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                                />
                            </svg>
                        </motion.div>
                    </motion.button>
                </div>
            </div>

            {/* Minimal Contact Form */}
            <div className="container-wide relative z-10 mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center justify-center text-center mb-8"
                >
                    <h3 className="text-xl md:text-2xl font-semibold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white via-white/80 to-white/60">
                        {contactHeading}
                    </h3>
                    <p className="text-sm text-[var(--color-text-muted)] mb-6 max-w-sm">
                        {contactSubHeading}
                    </p>
                    <ContactForm />
                </motion.div>
            </div>

            {/* Particle Text Effect (desktop) / Static Gradient Text (mobile) */}
            <div className="w-full h-[300px] md:h-[400px] relative mb-16">
                {isMobile || isTouchDevice ? (
                    <motion.div
                        className="w-full h-full flex items-center justify-center"
                        onViewportEnter={playBrand}
                        viewport={{ once: true, amount: 0.3 }}
                    >
                        <h2
                            ref={brandRef}
                            className="text-7xl md:text-8xl font-black tracking-tighter text-white select-none opacity-0"
                        >
                            Roki Roy
                        </h2>
                    </motion.div>
                ) : (
                    <ParticleTextEffect
                        text="Roki Roy"
                        className="w-full h-full"
                        colors={[
                            '7C3AED',
                            '8B5CF6',
                            'A78BFA',
                            'C4B5FD',
                            'DDD6FE',
                            'EDE9FE',
                            'FFFFFF',
                        ]}
                        animationForce={60}
                        particleDensity={4}
                        enableInitialAnimation={true}
                    />
                )}
            </div>

            {/* Bottom Bar - Below Particle Text */}
            <div className="relative z-10">
                <div className="container-wide">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="pt-8 border-t border-white/10 text-center"
                    >
                        <p className="text-xs text-[var(--color-text-muted)]">
                            © {currentYear} {copyrightText} <span className="text-white">India 🇮🇳</span>.
                        </p>
                    </motion.div>
                </div>
            </div>
        </footer>
    );
}

// Social Icons


function LinkedInIcon() {
    return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
    );
}

