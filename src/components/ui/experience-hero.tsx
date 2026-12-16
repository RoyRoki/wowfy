"use client";

import React, { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMobileDetect } from "@/hooks/useMobileDetect";
import { useMediaQuery } from "@/hooks/useMediaQuery";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const WHATSAPP_URL = "https://wa.me/919800881300";
const ROTATING_WORDS = ["Websites", "Web Apps", "Mobile Apps", "SaaS"];

/* ------------------------------------------------------------------ */
/* 3D: iridescent core + wireframe shell + orbit rings, mouse-tilted   */
/* ------------------------------------------------------------------ */

const Core = ({ compact }: { compact: boolean }) => {
    const group = useRef<THREE.Group>(null);
    const shell = useRef<THREE.Mesh>(null);
    const ringA = useRef<THREE.Mesh>(null);
    const ringB = useRef<THREE.Mesh>(null);
    const mat = useRef<React.ComponentRef<typeof MeshDistortMaterial>>(null);
    const hue = useRef(new THREE.Color());

    useFrame((state, delta) => {
        const t = state.clock.getElapsedTime();
        if (group.current) {
            // Ease toward the pointer for a subtle parallax tilt
            group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.35, 0.05);
            group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.5, 0.05);
        }
        if (shell.current) {
            shell.current.rotation.y += delta * 0.15;
            shell.current.rotation.z -= delta * 0.08;
        }
        if (ringA.current) ringA.current.rotation.z += delta * 0.4;
        if (ringB.current) ringB.current.rotation.z -= delta * 0.25;
        if (mat.current) {
            // Slow colour cycle: indigo → violet → cyan
            hue.current.setHSL(0.68 + Math.sin(t * 0.25) * 0.1, 0.85, 0.55);
            mat.current.color.copy(hue.current);
            mat.current.emissive.copy(hue.current).multiplyScalar(0.35);
        }
    });

    const s = compact ? 0.85 : 1;

    return (
        <group ref={group} scale={s}>
            <Float speed={1.6} rotationIntensity={0.6} floatIntensity={1.2}>
                <mesh>
                    <icosahedronGeometry args={[7, 8]} />
                    <MeshDistortMaterial
                        ref={mat}
                        color="#6d5dfc"
                        emissive="#2a1f80"
                        speed={2.2}
                        distort={0.38}
                        roughness={0.4}
                        metalness={0.35}
                    />
                </mesh>
                <mesh ref={shell}>
                    <icosahedronGeometry args={[10.5, 1]} />
                    <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.12} />
                </mesh>
            </Float>
            <mesh ref={ringA} rotation={[Math.PI / 2.4, 0.3, 0]}>
                <torusGeometry args={[14, 0.06, 8, 160]} />
                <meshBasicMaterial color="#a78bfa" transparent opacity={0.55} />
            </mesh>
            <mesh ref={ringB} rotation={[Math.PI / 1.8, -0.5, 0]}>
                <torusGeometry args={[17, 0.04, 8, 160]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} />
            </mesh>
        </group>
    );
};

/* ------------------------------------------------------------------ */
/* Rotating word (GSAP vertical flip)                                  */
/* ------------------------------------------------------------------ */

const RotatingWord = ({ reduced }: { reduced: boolean }) => {
    const [i, setI] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (reduced) return;
        const id = window.setInterval(() => {
            if (!ref.current) return;
            gsap.to(ref.current, {
                yPercent: -110, opacity: 0, duration: 0.45, ease: "power3.in",
                onComplete: () => {
                    setI((p) => (p + 1) % ROTATING_WORDS.length);
                    gsap.fromTo(ref.current, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
                },
            });
        }, 2600);
        return () => window.clearInterval(id);
    }, [reduced]);

    return (
        <span className="relative inline-flex overflow-hidden align-bottom">
            <span ref={ref} className="inline-block bg-gradient-to-r from-violet-300 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                {ROTATING_WORDS[i]}
            </span>
        </span>
    );
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const ExperienceHero = () => {
    const containerRef = useRef<HTMLElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const visualRef = useRef<HTMLDivElement>(null);
    const ctaRef = useRef<HTMLAnchorElement>(null);
    const { isTouchDevice, isMobile } = useMobileDetect();
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

    useEffect(() => {
        if (reduced) return;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
            tl.from(".hero-brand", { y: 20, opacity: 0, duration: 1 })
                .from(".hero-line > span", { yPercent: 115, rotate: 3, duration: 1.4, stagger: 0.12 }, "-=0.6")
                .from(".hero-fade", { y: 24, opacity: 0, duration: 1.1, stagger: 0.1 }, "-=0.9")
                .from(visualRef.current, { scale: 0.85, opacity: 0, duration: 2 }, 0.2)
                .from(".hero-card", { x: 40, opacity: 0, duration: 1.2, stagger: 0.12 }, "-=1.4")
                .from(".hero-scroll", { opacity: 0, duration: 1 }, "-=0.6");

            // Gentle idle float on the glass cards
            gsap.utils.toArray<HTMLElement>(".hero-card").forEach((el, idx) => {
                gsap.to(el, { y: idx % 2 ? 10 : -10, duration: 3 + idx * 0.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 });
            });

            // Scroll-out parallax: content lifts and fades, visual drifts slower
            gsap.to(contentRef.current, {
                yPercent: -18, opacity: 0, ease: "none",
                scrollTrigger: { trigger: containerRef.current, start: "top top", end: "bottom top", scrub: true },
            });
            gsap.to(visualRef.current, {
                yPercent: 12, scale: 0.9, ease: "none",
                scrollTrigger: { trigger: containerRef.current, start: "top top", end: "bottom top", scrub: true },
            });

            // Magnetic CTA — desktop only
            if (!isTouchDevice) {
                const onMove = (e: MouseEvent) => {
                    const el = ctaRef.current;
                    if (!el) return;
                    const r = el.getBoundingClientRect();
                    const dx = e.clientX - (r.left + r.width / 2);
                    const dy = e.clientY - (r.top + r.height / 2);
                    if (Math.hypot(dx, dy) < 140) gsap.to(el, { x: dx * 0.3, y: dy * 0.3, duration: 0.5 });
                    else gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.35)" });
                };
                window.addEventListener("mousemove", onMove);
                return () => window.removeEventListener("mousemove", onMove);
            }
        }, containerRef);
        return () => ctx.revert();
    }, [isTouchDevice, reduced]);

    return (
        <section
            ref={containerRef}
            className="relative min-h-[100svh] w-full overflow-hidden bg-[#050507] selection:bg-white selection:text-black"
        >
            {/* ---------- Background ---------- */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className="hero-aurora absolute -left-[10%] top-[-20%] h-[70vh] w-[70vh] rounded-full bg-indigo-600/25 blur-[120px]" />
                <div className="hero-aurora absolute right-[-10%] top-[10%] h-[75vh] w-[75vh] rounded-full bg-violet-600/20 blur-[140px] [animation-delay:-6s]" />
                <div className="hero-aurora absolute bottom-[-25%] left-[35%] h-[60vh] w-[60vh] rounded-full bg-cyan-500/10 blur-[120px] [animation-delay:-12s]" />
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
                        backgroundSize: "72px 72px",
                        maskImage: "radial-gradient(ellipse 70% 60% at 60% 45%, #000 30%, transparent 75%)",
                        WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 60% 45%, #000 30%, transparent 75%)",
                    }}
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#050507]" />
            </div>

            <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1500px] grid-cols-1 items-center gap-2 px-6 pb-28 pt-16 md:px-12 lg:grid-cols-12 lg:gap-8 lg:px-16 lg:pb-16 lg:pt-28">
                {/* ---------- Left: copy ---------- */}
                <div ref={contentRef} className="order-2 flex flex-col lg:order-1 lg:col-span-7">
                    {/* Brand */}
                    <div className="hero-brand mb-5 lg:mb-8 flex items-center gap-4">
                        <span className="relative flex h-3 w-3">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
                        </span>
                        <span className="hero-wordmark font-display text-2xl font-extrabold tracking-[0.18em] md:text-3xl">
                            ROKIROY
                        </span>
                        <span className="hidden h-px w-10 bg-white/25 sm:block" />
                        <span className="hidden font-mono text-[11px] uppercase tracking-[0.25em] text-white/60 sm:block">
                            Digital Studio
                        </span>
                    </div>

                    <h1 className="font-display font-black uppercase leading-[0.92] tracking-tighter text-white text-[clamp(2.6rem,6.4vw,7.25rem)]">
                        <span className="hero-line block overflow-hidden pb-[0.06em]"><span className="block">Freelance</span></span>
                        <span className="hero-line block overflow-hidden pb-[0.06em]"><span className="block hero-outline">Full-Stack</span></span>
                        <span className="hero-line block overflow-hidden pb-[0.06em]"><span className="block">Developer</span></span>
                    </h1>

                    <p className="hero-fade mt-6 font-heading text-xl font-semibold text-white md:text-2xl">
                        I build <RotatingWord reduced={reduced} /> that ship.
                    </p>

                    <p className="hero-fade mt-4 max-w-xl text-[15px] leading-relaxed text-white/65 md:text-base">
                        I’m Roki Roy, a freelance full-stack developer in Siliguri, India. I build websites, web apps
                        and mobile apps for startups, leading a small senior team from design through deployment.
                    </p>

                    <div className="hero-fade mt-7 lg:mt-9 flex flex-wrap items-center gap-4">
                        <a
                            ref={ctaRef}
                            href={WHATSAPP_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-white px-7 py-4 text-sm font-semibold text-black shadow-[0_0_40px_-8px_rgba(139,92,246,0.7)] transition-shadow hover:shadow-[0_0_60px_-6px_rgba(37,211,102,0.8)]"
                        >
                            <span className="absolute inset-0 -translate-x-full bg-[#25D366] transition-transform duration-500 ease-out group-hover:translate-x-0" />
                            <svg className="relative" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            <span className="relative">Chat on WhatsApp</span>
                        </a>
                        <a
                            href="#portfolio"
                            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10"
                        >
                            See my work
                            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </a>
                    </div>
                </div>

                {/* ---------- Right: 3D + glass cards ---------- */}
                <div className="relative order-1 h-[30vh] min-h-[220px] lg:order-2 lg:col-span-5 lg:h-[72vh] lg:min-h-[520px]">
                    <div ref={visualRef} className="absolute inset-0">
                        <div aria-hidden className="absolute inset-[12%] rounded-full bg-violet-500/20 blur-[80px]" />
                        <Canvas
                            camera={{ position: [0, 0, 60], fov: 40 }}
                            dpr={isTouchDevice ? [1, 1.5] : [1, 2]}
                            gl={{ antialias: true, alpha: true }}
                            className="!absolute inset-0"
                        >
                            <ambientLight intensity={0.5} />
                            <pointLight position={[20, 20, 20]} intensity={900} color="#c4b5fd" />
                            <pointLight position={[-20, -10, 10]} intensity={700} color="#22d3ee" />
                            <directionalLight position={[0, 10, 20]} intensity={1.2} />
                            <Core compact={isMobile} />
                        </Canvas>
                    </div>

                    {/* Floating glass cards (desktop) */}
                    <div className="hero-card absolute left-0 top-[12%] hidden rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-xl lg:block">
                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available now
                        </div>
                        <div className="mt-1 font-heading text-sm font-semibold text-white">Taking new projects</div>
                    </div>
                    <div className="hero-card absolute right-0 top-[44%] hidden rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-xl lg:block">
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Stack</div>
                        <div className="mt-2 flex gap-2">
                            {["Web", "Mobile", "Cloud"].map((t) => (
                                <span key={t} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/85">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="hero-card absolute bottom-[8%] left-[8%] hidden rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-xl lg:block">
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Based in</div>
                        <div className="mt-1 font-heading text-sm font-semibold text-white">Siliguri, India · IST</div>
                    </div>
                </div>
            </div>

            {/* Scroll cue */}
            <div aria-hidden className="hero-scroll absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">Scroll</span>
                <span className="relative h-10 w-px overflow-hidden bg-white/10">
                    <span className="hero-scroll-dot absolute left-0 top-0 h-4 w-px bg-white/80" />
                </span>
            </div>
        </section>
    );
};

export default ExperienceHero;
