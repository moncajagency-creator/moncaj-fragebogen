"use client";
import { useEffect, useRef, useState } from "react";

/** Blendet Inhalte beim Scrollen sanft ein. Bei "weniger Bewegung" sofort sichtbar. */
export function Einblenden({ children, className = "", verzoegerung = 0 }: { children: React.ReactNode; className?: string; verzoegerung?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [da, setDa] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDa(true); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${verzoegerung}ms` }} className={`einblenden ${da ? "da" : ""} ${className}`}>
      {children}
    </div>
  );
}
