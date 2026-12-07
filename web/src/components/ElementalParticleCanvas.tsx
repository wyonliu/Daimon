'use client';

import { useEffect, useRef } from 'react';

interface ElementalParticleCanvasProps {
  element?: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water' | 'Gold';
  intensity?: number;
  size?: number;
  className?: string;
}

const ELEMENT_PALETTE: Record<string, [string, string, string]> = {
  Wood:  ['rgba(110, 174, 134, 0.92)', 'rgba(201, 169, 110, 0.78)', 'rgba(244, 239, 230, 0.55)'],
  Fire:  ['rgba(214, 108, 88, 0.92)',  'rgba(229, 207, 160, 0.82)', 'rgba(244, 239, 230, 0.58)'],
  Earth: ['rgba(196, 158, 98, 0.92)',  'rgba(201, 169, 110, 0.82)', 'rgba(244, 239, 230, 0.55)'],
  Metal: ['rgba(229, 207, 160, 0.94)', 'rgba(244, 239, 230, 0.85)', 'rgba(180, 188, 200, 0.58)'],
  Water: ['rgba(102, 148, 196, 0.92)', 'rgba(201, 169, 110, 0.75)', 'rgba(244, 239, 230, 0.56)'],
  Gold:  ['rgba(218, 188, 132, 0.95)', 'rgba(244, 239, 230, 0.84)', 'rgba(201, 169, 110, 0.62)'],
};

export default function ElementalParticleCanvas({
  element = 'Gold',
  intensity = 1,
  size = 220,
  className = '',
}: ElementalParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const count = 108;
    const palette = ELEMENT_PALETTE[element] || ELEMENT_PALETTE.Gold;
    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2 + (i % 7) * 0.23,
      baseRadius: (18 + ((i * 19) % 76)) * (size / 220),
      speed: (0.003 + (i % 5) * 0.0012) * (i % 2 === 0 ? 1 : -0.75),
      size: 1.0 + (i % 4) * 0.55,
      color: palette[i % palette.length],
      phaseOffset: i * 0.41,
    }));

    let rafId = 0;
    let t = 0;

    const drawFrame = () => {
      t += 0.016 * Math.max(0.5, intensity);
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const breath = 1 + Math.sin(t * 1.3) * 0.04;

      // Ambient warm champagne nebula halo
      const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.44);
      coreGrad.addColorStop(0, palette[0]);
      coreGrad.addColorStop(0.28, 'rgba(201, 169, 110, 0.18)');
      coreGrad.addColorStop(0.65, 'rgba(201, 169, 110, 0.05)');
      coreGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
      ctx.fill();

      // Concentric engraved armillary rings
      for (const [idx, rRatio] of ([0.20, 0.32, 0.43] as const).entries()) {
        ctx.strokeStyle = idx === 1 ? 'rgba(229, 207, 160, 0.34)' : 'rgba(201, 169, 110, 0.22)';
        ctx.lineWidth = idx === 1 ? 1.0 : 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy, size * rRatio * breath, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Tilted ecliptic orbital ellipse
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.42 + t * 0.06);
      ctx.strokeStyle = 'rgba(201, 169, 110, 0.26)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.41 * breath, size * 0.17 * breath, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 36 Astrolabe degree ticks around outer ring
      const outerR = size * 0.43 * breath;
      ctx.strokeStyle = 'rgba(229, 207, 160, 0.32)';
      ctx.lineWidth = 0.85;
      for (let deg = 0; deg < 36; deg++) {
        const a = (deg / 36) * Math.PI * 2 + t * 0.04;
        const tickLen = deg % 3 === 0 ? 5.5 : 2.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (outerR - tickLen), cy + Math.sin(a) * (outerR - tickLen));
        ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
        ctx.stroke();
      }

      // Central solar-lunar gold nucleus
      ctx.fillStyle = 'rgba(244, 239, 230, 0.92)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8 * breath, 0, Math.PI * 2);
      ctx.fill();

      // Orbital particles
      for (const p of particles) {
        p.angle += p.speed * Math.max(0.6, intensity);
        const wave = Math.sin(t * 1.7 + p.phaseOffset) * 5.0;
        const r = (p.baseRadius + wave) * breath;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r * 0.93;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    drawFrame();
    return () => cancelAnimationFrame(rafId);
  }, [element, intensity, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}
