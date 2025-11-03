import React, { useEffect, useMemo, useState } from "react";
import { Award, BarChart3, Settings } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import HeatmapCanvas from "@/components/HeatmapCanvas";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Entry = {
  entry_id: string;
  user_id?: string;
  date_created: string; // YYYY-MM-DD
  topic: string;
  entry_type: "reflection" | "assignment" | "journal" | "lesson";
  clarity_score: number; // 0-100
  word_count?: number;
  time_spent_minutes?: number;
};

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function lerpColor(a: number[], b: number[], t: number) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(a[1] + (b[1] - a[1]) * t)}, ${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

function clarityToColor(clarity: number | null) {
  if (clarity === null || clarity === 0) return "#F3F4F6";
  const t = Math.max(0, Math.min(1, clarity / 100));
  if (t < 0.5) return lerpColor([200, 30, 60], [255, 200, 0], t / 0.5);
  return lerpColor([255, 200, 0], [0, 160, 110], (t - 0.5) / 0.5);
}

function aggregateEntriesByDate(entries: Entry[]) {
  const map: Record<string, { count: number; avgClarity: number; entries: Entry[] }> = {};
  for (const e of entries) {
    const key = e.date_created;
    if (!map[key]) map[key] = { count: 0, avgClarity: 0, entries: [] };
    map[key].count += 1;
    map[key].avgClarity += e.clarity_score;
    map[key].entries.push(e);
  }
  for (const k of Object.keys(map)) {
    map[k].avgClarity = Math.round(map[k].avgClarity / map[k].count);
  }
  return map;
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateDummyEntries(daysBack = 180, density = 0.55): Entry[] {
  const entries: Entry[] = [];
  const topics = [
    "Childhood memory",
    "Goal reflection",
    "Lesson: Cognitive bias",
    "Journal: Mood",
    "Assignment: Recall task",
    "Reflection: Growth",
  ];
  const types: Entry["entry_type"][] = ["reflection", "assignment", "journal", "lesson"];
  const today = new Date();
  for (let i = 0; i < daysBack; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    if (Math.random() < density) {
      const count = randomInt(1, 3);
      for (let j = 0; j < count; j++) {
        const clarity = Math.max(0, Math.min(100, Math.round(40 + (Math.random() - 0.2) * 60)));
        entries.push({
          entry_id: `e-${key}-${j}`,
          date_created: key,
          topic: topics[Math.floor(Math.random() * topics.length)],
          entry_type: types[Math.floor(Math.random() * types.length)],
          clarity_score: clarity,
          word_count: randomInt(30, 400),
          time_spent_minutes: randomInt(1, 60),
        });
      }
    }
  }
  return entries;
}

function computeDayStreak(aggregated: ReturnType<typeof aggregateEntriesByDate>) {
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (true) {
    const key = formatDateKey(d);
    const cell = aggregated[key];
    if (cell && cell.count > 0) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

const HeatmapGrid: React.FC<{
  weeks: number;
  aggregated: ReturnType<typeof aggregateEntriesByDate>;
  onDayClick?: (dateKey: string, entries: Entry[]) => void;
  highlighted?: Set<string>;
  glowActive?: boolean;
}> = ({ weeks, aggregated, onDayClick, highlighted, glowActive }) => {
  const today = new Date();
  const cols = weeks;

  const lastSunday = new Date(today);
  lastSunday.setDate(today.getDate() - today.getDay());
  lastSunday.setHours(0, 0, 0, 0);

  const start = new Date(lastSunday);
  start.setDate(lastSunday.getDate() - (cols - 1) * 7);
  start.setHours(0, 0, 0, 0);

  const columns: string[][] = [];
  for (let c = 0; c < cols; c++) {
    const col: string[] = [];
    for (let r = 0; r < 7; r++) {
      const d = new Date(start);
      d.setDate(start.getDate() + c * 7 + r);
      col.push(formatDateKey(d));
    }
    columns.push(col);
  }

  const clarities = Object.values(aggregated).map((v) => v.avgClarity);
  const maxClarity = clarities.length ? Math.max(...clarities) : 100;

  const CELL = 22;
  const H_GAP = 6;

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-end" style={{ width: 24, marginTop: 2 }}>
        {DAYS.map((d) => (
          <div key={d} className="text-xs text-foreground/70" style={{ height: CELL, lineHeight: `${CELL}px` }} aria-hidden>
            {d.charAt(0)}
          </div>
        ))}
      </div>

      <div className="overflow-auto">
        <div className="flex flex-col" style={{ gap: 0 }}>
          {DAYS.map((day, rowIndex) => (
            <div key={day} className="flex items-center" style={{ minWidth: cols * (CELL + H_GAP), height: CELL, gap: H_GAP }}>
              {columns.map((col, colIndex) => {
                const dateKey = col[rowIndex];
                const cell = aggregated[dateKey];
                const clarity = cell ? cell.avgClarity : null;
                const color = clarityToColor(clarity);
                const isHighlighted = highlighted?.has(dateKey) ?? false;
                const cellDate = new Date(dateKey + "T00:00:00");
                const isFuture = cellDate.getTime() > today.getTime();

                const style: React.CSSProperties = {
                  background: isFuture ? '#F9FAFB' : color,
                  width: CELL,
                  height: CELL,
                  borderRadius: 4,
                  border: '1px solid rgba(0,0,0,0.06)',
                  boxShadow: isHighlighted && glowActive ? '0 0 8px rgba(0,160,110,0.45)' : undefined,
                  cursor: isFuture ? 'default' : 'pointer',
                  opacity: isFuture ? 0.4 : 1,
                  padding: 0,
                  margin: 0,
                  display: 'inline-block',
                };

                return (
                  <button
                    key={`${dateKey}-${colIndex}`}
                    onClick={() => !isFuture && onDayClick?.(dateKey, cell?.entries ?? [])}
                    title={cell ? `${cell.count} entries • clarity ${cell.avgClarity}%` : 'No entries'}
                    className="focus:outline-none"
                    style={style}
                    aria-pressed={isHighlighted}
                    disabled={isFuture}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="ml-4 flex items-center space-x-2">
        <div className="text-xs text-foreground/70">Legend</div>
        <div className="flex items-center gap-1">
          {[0, 0.33, 0.66, 1].map((t, i) => (
            <div key={i} className="w-6 h-3 rounded-sm border" style={{ background: clarityToColor(Math.round(t * maxClarity)) }} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Modal: React.FC<{ open: boolean; onClose: () => void; title?: string } & React.PropsWithChildren> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#071422] rounded-lg p-4 w-[min(720px,95%)] z-50">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold">{title}</div>
          <Button variant="ghost" size="sm" onClick={onClose}>Close</Button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

const Analytics: React.FC = () => {
  const [entries, setEntries] = useState<Entry[]>(() => generateDummyEntries(26 * 7, 0.55));

  useEffect(() => {
    let mounted = true;
    (async function fetchMilestones() {
      try {
        const res = await (await import('@/lib/api')).apiFetch('biography-milestones');
        if (!res || !res.ok) return;
        const data = await res.json().catch(() => null);
        if (!Array.isArray(data)) return;

        // Map API milestones to heatmap entries. Use completedAt when available, otherwise derive a reasonable date from the milestone week.
        const now = new Date();
        const created: Entry[] = (data || []).map((m: any, i: number) => {
          const topic = String(m.title ?? m.topic ?? m.name ?? 'Milestone');

          // Determine date: prefer completedAt, fallback to week-based placement, otherwise spread across recent days.
          let dateObj: Date | null = null;
          if (m.completedAt) {
            const parsed = new Date(String(m.completedAt));
            if (!isNaN(parsed.getTime())) dateObj = parsed;
          }

          if (!dateObj) {
            const weekNum = Number(m.week ?? m.weekNumber ?? NaN);
            if (!isNaN(weekNum)) {
              // place milestone approximately weekNum weeks ago within the 26-week window
              const weeksAgo = Math.max(0, 26 - Math.min(26, weekNum));
              const d = new Date(now);
              d.setDate(now.getDate() - weeksAgo * 7 - (i % 7));
              dateObj = d;
            } else {
              const d = new Date(now);
              d.setDate(now.getDate() - (i % (26 * 7)));
              dateObj = d;
            }
          }

          const dateKey = formatDateKey(dateObj);

          // Clarity: prefer explicit progress if provided, otherwise derive from completed flag or reasonable defaults
          let clarity = 50;
          if (typeof m.progress === 'number' && !isNaN(m.progress)) {
            clarity = Math.round(Math.max(0, Math.min(100, Number(m.progress))));
          } else if (m.completed) {
            clarity = Math.round(Math.max(60, Math.min(100, 70 + (i % 21))));
          } else {
            clarity = Math.round(Math.max(30, Math.min(85, 40 + (i % 46))));
          }

          // Word count: approximate from objective/description length when available
          const objective = String(m.objective ?? m.description ?? m.task ?? '');
          const word_count = objective.trim() ? Math.max(20, objective.trim().split(/\s+/).length) : (typeof m.wordCount === 'number' ? Math.max(10, Math.round(m.wordCount)) : Math.max(60, 80 + (i % 140)));

          const entryId = `m-${String(m.id ?? i)}`;

          return {
            entry_id: entryId,
            date_created: dateKey,
            clarity_score: clarity,
            topic,
            entry_type: 'lesson',
            word_count,
          } as Entry;
        });

        if (mounted && created.length) {
          // Merge milestone entries with existing entries, preferring milestone entries (put them first and avoid duplicates by id)
          setEntries((prev) => {
            const map = new Map<string, Entry>();
            for (const c of created) map.set(c.entry_id, c);
            for (const p of prev) {
              if (!map.has(p.entry_id)) map.set(p.entry_id, p);
            }
            return Array.from(map.values());
          });
        }
      } catch (err) {
        console.debug('fetchMilestones failed', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const aggregated = useMemo(() => aggregateEntriesByDate(entries), [entries]);

  const [highlightedDates, setHighlightedDates] = useState<Set<string>>(new Set());
  const [glowActive, setGlowActive] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalEntries, setModalEntries] = useState<Entry[]>([]);

  function simulateTwinResponse() {
    const keys = Object.keys(aggregated);
    const sorted = keys.slice().sort((a, b) => (aggregated[b]?.avgClarity ?? 0) - (aggregated[a]?.avgClarity ?? 0));
    const referenced = sorted.slice(0, 8);
    setHighlightedDates(new Set(referenced));
    setGlowActive(true);

    const vals = referenced.map((k) => aggregated[k]?.avgClarity ?? 0);
    const avg = vals.reduce((s, n) => s + n, 0) / (vals.length || 1);
    setConfidence(Math.round(avg));

    const refsEntries = referenced.flatMap((k) => aggregated[k]?.entries ?? []);
    setModalEntries(refsEntries.slice(0, 50));
    setModalTitle(`Referenced entries (${refsEntries.length})`);
    setModalOpen(true);
  }

  function clearGlow() {
    setGlowActive(false);
    setHighlightedDates(new Set());
    setConfidence(null);
  }

  function onDayClick(dateKey: string, dayEntries: Entry[]) {
    setModalTitle(`${dateKey} — ${dayEntries.length} entries`);
    setModalEntries(dayEntries.length ? dayEntries : []);
    setModalOpen(true);
  }

  const confidenceLabel = useMemo(() => {
    if (confidence === null) return "—";
    if (confidence >= 75) return "High";
    if (confidence >= 40) return "Medium";
    return "Low";
  }, [confidence]);

  const confidenceClass = useMemo(() => {
    if (confidence === null) return "bg-secondary text-secondary-foreground";
    if (confidence >= 75) return "bg-emerald-600 text-white";
    if (confidence >= 40) return "bg-amber-600 text-white";
    return "bg-red-600 text-white";
  }, [confidence]);

  const totalEntries = entries.length;
  const activeDays = Object.keys(aggregated).length;
  const avgClarity = Math.round(entries.reduce((s, e) => s + e.clarity_score, 0) / (entries.length || 1));
  const dayStreak = useMemo(() => computeDayStreak(aggregated), [aggregated]);

  return (
    <div className="space-y-4 max-w-full">
      <div>
        <h1 className="text-sm sm:text-base font-semibold mb-1 bg-gradient-to-r from-electric-teal to-cyber-blue bg-clip-text text-transparent">Twin Heatmap System</h1>
        <p className="text-xs text-gray-800 dark:text-gray-100 font-medium">A living visual story of your Twin's training: clarity, traceability and confidence.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-electric-teal/12 to-neural-blue/12 border-electric-teal/30 shadow-md">
          <CardContent className="p-3 text-center">
            <div className="text-base font-bold text-electric-teal">{totalEntries.toLocaleString()}</div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">Total Entries</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyber-blue/12 to-neural-blue/12 border-cyber-blue/30 shadow-md">
          <CardContent className="p-3 text-center">
            <div className="text-base font-bold text-cyber-blue">{dayStreak}</div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">Day Streak</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-ai-accent/12 to-electric-teal/12 border-ai-accent/30 shadow-md">
          <CardContent className="p-3 text-center">
            <div className="text-base font-bold text-ai-accent">{avgClarity}</div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">Avg Clarity</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-neural-blue/12 to-cyber-blue/12 border-neural-blue/30 shadow-md">
          <CardContent className="p-3 text-center">
            <div className="text-base font-bold text-neural-blue">{activeDays}</div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">Active Days</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyber-blue" />
            Training Visualization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Button onClick={simulateTwinResponse} size="sm" className="bg-cyber-blue hover:bg-cyber-blue/90">Simulate Twin Response</Button>
              <Button onClick={clearGlow} size="sm" variant="outline">Clear Glow</Button>
            </div>
            <div className="sm:ml-auto grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] gap-2 items-center w-full sm:w-auto">
              <div className="text-xs text-foreground/80">Confidence</div>
              <div className="w-full sm:w-48"><Progress value={confidence ?? 0} /></div>
              <Badge className={`${confidenceClass} border-0`}>{confidenceLabel}{confidence !== null ? ` (${confidence}%)` : ""}</Badge>
            </div>
          </div>

          <div className="mt-6">
            <HeatmapCanvas weeks={26} aggregated={aggregated} onDayClick={onDayClick} highlighted={highlightedDates} glowActive={glowActive} />
          </div>

          <div className="mt-3 text-xs text-foreground/70">Each cell represents a day. Color = average clarity of entries that day. Click a day to inspect entries. Simulate a Twin response to show which days it referenced (glow) and the confidence score.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-electric-teal" />
            Transparency & Glow Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-foreground/80">
            <div>
              When the Twin produces an output, highlighted days show the exact entries it referenced. Click any highlighted cell to view source entries and clarity scores — then edit or improve those entries to increase Twin confidence.
            </div>
            <div>
              Confidence indicates how strongly the referenced data supports the answer. High confidence means the Twin used clear, high-clarity entries; low confidence indicates weak or mixed sources.
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-600" />
            Inspect Entries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-foreground/80">Click a day on the heatmap or open the simulated response modal to inspect the entries used by the Twin. Each entry shows id, topic, type, clarity score, and word count.</div>
        </CardContent>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={modalTitle}>
        <div className="space-y-2 max-h-[60vh] overflow-auto">
          {modalEntries.length === 0 ? (
            <div className="text-sm text-foreground/70">No entries for this day.</div>
          ) : (
            modalEntries.map((e) => (
              <div key={e.entry_id} className="p-3 rounded border bg-muted/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{e.topic}</div>
                    <div className="text-xs text-foreground/80">{e.entry_type} • {e.date_created}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">Clarity {e.clarity_score}%</div>
                    <div className="text-xs text-foreground/80">Words: {e.word_count}</div>
                  </div>
                </div>
                <div className="text-xs text-foreground/70 mt-2">id: {e.entry_id}</div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Analytics;
