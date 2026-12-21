"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowRight, MailIcon } from "@/components/site/Icons";

/** `role` and `email` come from the server page, so the site settings never ship in browser code. */
export function Hero({ role, email }: { role: string; email: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const opacity = useTransform(scrollYProgress, [0.12, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0.12, 1], [1, 0.9]);
  const y = useTransform(scrollYProgress, [0.12, 1], [0, 140]);

  // Starfield: depth-scaled twinkle, pointer parallax, an occasional shooting star.
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    type Star = { x: number; y: number; z: number; r: number; tw: number; sp: number };
    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let tx = 0;
    let ty = 0;
    let rgb = "255, 255, 255";
    let alpha = 1;
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShoot = performance.now() + 3500;

    const readColor = () => {
      const cs = getComputedStyle(document.documentElement);
      rgb = cs.getPropertyValue("--star").trim() || "255, 255, 255";
      alpha = parseFloat(cs.getPropertyValue("--star-a")) || 1;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(240, (w * h) / 6500));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.85 + 0.15,
        r: Math.random() * 1.05 + 0.25,
        tw: Math.random() * Math.PI * 2,
        sp: 0.5 + Math.random() * 1.7,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      tx += (pointer.current.x - tx) * 0.045;
      ty += (pointer.current.y - ty) * 0.045;
      for (const s of stars) {
        const a = alpha * (still ? 0.65 * s.z : (0.3 + 0.7 * Math.abs(Math.sin((t / 1000) * s.sp + s.tw))) * s.z);
        ctx.beginPath();
        ctx.arc(s.x - tx * 22 * s.z, s.y - ty * 14 * s.z, s.r * (0.55 + s.z * 0.65), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
        ctx.fill();
      }
      if (!still) {
        if (!shoot && t > nextShoot) {
          shoot = { x: Math.random() * w * 0.6, y: Math.random() * h * 0.35, vx: 8 + Math.random() * 5, vy: 2.6 + Math.random() * 2.2, life: 0 };
        }
        if (shoot) {
          shoot.life++;
          shoot.x += shoot.vx;
          shoot.y += shoot.vy;
          const tail = 13;
          const fade = Math.max(0, 1 - shoot.life / 70);
          const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
          g.addColorStop(0, `rgba(${rgb}, ${0.95 * fade})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(shoot.x, shoot.y);
          ctx.lineTo(shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
          ctx.stroke();
          if (shoot.life > 70 || shoot.x > w + 200) {
            shoot = null;
            nextShoot = t + 5000 + Math.random() * 8000;
          }
        }
        if (visible) raf = requestAnimationFrame(draw);
      }
    };

    readColor();
    resize();
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !still) raf = requestAnimationFrame(draw);
    });
    io.observe(section);

    const mo = new MutationObserver(() => {
      readColor();
      if (still) draw(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero"
      id="top"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        pointer.current = { x: nx, y: ny };
        e.currentTarget.style.setProperty("--px", nx.toFixed(3));
        e.currentTarget.style.setProperty("--py", ny.toFixed(3));
      }}
    >
      <canvas ref={canvasRef} className="stars-canvas" aria-hidden />
      <div className="horizon" aria-hidden />

      <motion.div className="container hero-inner" style={reduce ? undefined : { opacity, scale, y }}>
        <div className="avatar" data-hero style={{ "--i": 0 } as React.CSSProperties}>
          <Image src="/mofe.jpg" alt="Mofe Kayode" width={184} height={184} priority />
        </div>

        <h1 className="display" data-hero style={{ "--i": 1 } as React.CSSProperties}>
          <span className="line">Mofe Kayode</span>
          <span className="sub">{role}</span>
        </h1>

        <p className="lead hero-lead" data-hero style={{ "--i": 2 } as React.CSSProperties}>
          Previously at Google, then co-founder and CTO of PrepProof through two acquisitions. I take on a small number of
          projects for agencies and product teams building web apps, backend systems, and AI agents.
        </p>

        <div className="hero-cta" data-hero style={{ "--i": 3 } as React.CSSProperties}>
          <Magnetic>
            <Link href="#work" className="btn btn--lg">
              See my work
              <ArrowRight />
            </Link>
          </Magnetic>
          <Magnetic>
            <a href={`mailto:${email}`} className="btn btn--lg btn--ghost">
              <MailIcon />
              Email me
            </a>
          </Magnetic>
        </div>
      </motion.div>

      <Link href="#work" className="scroll-cue" aria-label="Scroll to work" />
    </section>
  );
}
