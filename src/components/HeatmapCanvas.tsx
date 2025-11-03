import React, { useEffect, useRef } from 'react';
import { format as formatDateFn } from 'date-fns';

type Entry = {
  entry_id: string;
  date_created: string; // YYYY-MM-DD
  clarity_score: number;
};

function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }
function formatDateKey(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

const clarityToColor = (clarity: number | null) => {
  if (clarity === null || clarity === 0) return '#F3F4F6';
  const t = Math.max(0, Math.min(1, clarity / 100));
  const lerp = (a: number[], b: number[], tt: number) => `rgb(${Math.round(a[0] + (b[0] - a[0]) * tt)}, ${Math.round(a[1] + (b[1] - a[1]) * tt)}, ${Math.round(a[2] + (b[2] - a[2]) * tt)})`;
  if (t < 0.5) return lerp([200, 30, 60], [255, 200, 0], t / 0.5);
  return lerp([255, 200, 0], [0, 160, 110], (t - 0.5) / 0.5);
};

export default function HeatmapCanvas({
  weeks,
  aggregated,
  onDayClick,
  highlighted,
  glowActive,
}: {
  weeks: number;
  aggregated: Record<string, { count: number; avgClarity: number; entries: Entry[] }>;
  onDayClick?: (dateKey: string, entries: Entry[]) => void;
  highlighted?: Set<string>;
  glowActive?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let raf = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      const cols = weeks;
      const rows = 7;
      // compute cell size to fit within container width, with min/max
      const maxWidth = Math.max(320, rect.width - 40);
      const gap = 4;
      const cell = Math.max(8, Math.min(26, Math.floor((maxWidth - (cols - 1) * gap) / cols)));
      const width = cols * cell + (cols - 1) * gap + 1;
      const height = rows * cell + (rows - 1) * gap + 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.clearRect(0, 0, width, height);

      // compute grid start (left to right weeks; each column is a week, rows are Sun..Sat)
      const today = new Date();
      const lastSunday = new Date(today);
      lastSunday.setDate(today.getDate() - today.getDay());
      lastSunday.setHours(0, 0, 0, 0);
      const start = new Date(lastSunday);
      start.setDate(lastSunday.getDate() - (cols - 1) * 7);

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const d = new Date(start);
          d.setDate(start.getDate() + c * 7 + r);
          const key = formatDateKey(d);
          const cellX = c * (cell + gap);
          const cellY = r * (cell + gap);
          const cellData = aggregated[key];
          const clarity = cellData ? cellData.avgClarity : null;
          const color = clarityToColor(clarity ?? null);

          // draw background
          ctx.fillStyle = color;
          ctx.fillRect(cellX + 0.5, cellY + 0.5, cell - 1, cell - 1);

          // border
          ctx.strokeStyle = 'rgba(0,0,0,0.06)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cellX + 0.5, cellY + 0.5, cell - 1, cell - 1);

          // glow for highlighted
          if (highlighted && highlighted.has(key) && glowActive) {
            ctx.save();
            ctx.shadowColor = 'rgba(0,160,110,0.35)';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = 'rgba(0,160,110,0.6)';
            ctx.lineWidth = 2;
            ctx.strokeRect(cellX + 0.5, cellY + 0.5, cell - 1, cell - 1);
            ctx.restore();
          }

          // future days overlay
          const now = new Date(); now.setHours(0,0,0,0);
          if (d.getTime() > now.getTime()) {
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fillRect(cellX + 0.5, cellY + 0.5, cell - 1, cell - 1);
          }
        }
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(resize);
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [weeks, aggregated, highlighted, glowActive]);

  // handle clicks
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const onClick = (ev: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const dpr = window.devicePixelRatio || 1;
      const cssW = parseFloat(canvas.style.width || `${canvas.width / dpr}`);
      const cssH = parseFloat(canvas.style.height || `${canvas.height / dpr}`);
      // recompute cell and gap using same logic
      const cols = weeks; const rows = 7; const gap = 4;
      const maxWidth = Math.max(320, container.getBoundingClientRect().width - 40);
      const cell = Math.max(8, Math.min(26, Math.floor((maxWidth - (cols - 1) * gap) / cols)));

      const col = Math.floor(x / (cell + gap));
      const row = Math.floor(y / (cell + gap));
      if (col < 0 || col >= cols || row < 0 || row >= rows) return;

      const today = new Date();
      const lastSunday = new Date(today);
      lastSunday.setDate(today.getDate() - today.getDay());
      lastSunday.setHours(0,0,0,0);
      const start = new Date(lastSunday);
      start.setDate(lastSunday.getDate() - (cols - 1) * 7);
      const d = new Date(start);
      d.setDate(start.getDate() + col * 7 + row);
      const key = formatDateKey(d);
      const cellData = aggregated[key];
      if (d.getTime() > new Date().setHours(0,0,0,0)) return; // future
      onDayClick?.(key, cellData?.entries ?? []);
    };
    canvas.addEventListener('click', onClick);
    return () => canvas.removeEventListener('click', onClick);
  }, [weeks, aggregated, onDayClick]);

  return (
    <div ref={containerRef} style={{ width: '100%', overflow: 'auto' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}
