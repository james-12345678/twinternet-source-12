import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { apiFetch } from '@/lib/api';

const tryPaths = [
  'api/biography-milestones/task-answers',
  'biography-milestones/task-answers',
  'api/task-answers',
  'task-answers',
  'api/biography-milestones',
  'biography-milestones',
];

export default function DebugFindTask() {
  const [term, setTerm] = useState('How does theory help you see a text differently?');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  const log = (m: string) => setLogs((s) => [...s, m]);

  const runSearch = async () => {
    setLoading(true);
    setResults([]);
    setLogs([]);
    const lowered = String(term || '').toLowerCase();

    for (const p of tryPaths) {
      try {
        log(`Fetching ${p} ...`);
        const res = await apiFetch(p);
        if (!res) { log(`${p}: no response`); continue; }
        const status = res.status;
        log(`${p}: status ${status}`);
        if (!res.ok) continue;
        let json: any = null;
        try { json = await res.json().catch(() => null); } catch (e) { json = null; }
        if (!json) { log(`${p}: empty json`); continue; }

        const arr: any[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.taskAnswers)
            ? json.taskAnswers
            : Array.isArray(json?.items)
              ? json.items
              : Array.isArray(json?.data)
                ? json.data
                : [];

        if (!arr || arr.length === 0) { log(`${p}: no array found`); continue; }

        const matches = arr.filter((it: any) => JSON.stringify(it).toLowerCase().includes(lowered));
        if (matches.length) {
          log(`${p}: found ${matches.length} matches`);
          setResults((r) => [...r, ...matches.map((m:any)=>({ source: p, item: m }))]);
        } else {
          log(`${p}: no matches`);
        }
      } catch (err: any) {
        log(`${p}: error ${String(err?.message ?? err)}`);
        continue;
      }
    }

    // Also search localStorage keys/values for the term
    try {
      log('Searching localStorage...');
      const lsMatches: any[] = [];
      for (const i of Object.keys(localStorage)) {
        try {
          const v = localStorage.getItem(i) ?? '';
          if (String(i).toLowerCase().includes(lowered) || String(v).toLowerCase().includes(lowered)) {
            lsMatches.push({ key: i, value: v });
          }
        } catch (e) {}
      }
      if (lsMatches.length) {
        log(`localStorage: found ${lsMatches.length} matches`);
        setResults((r) => [...r, ...lsMatches.map((m:any)=>({ source: 'localStorage', item: m }))]);
      } else log('localStorage: no matches');
    } catch (e) { log('localStorage: error'); }

    setLoading(false);
  };

  return (
    <div className="p-4 max-w-3xl">
      <h2 className="text-lg font-semibold mb-3">Debug: Find task text in API / localStorage</h2>

      <div className="flex gap-2 mb-3">
        <Input value={term} onChange={(e:any) => setTerm(e.target.value)} />
        <Button onClick={runSearch} disabled={loading}>{loading ? 'Searching...' : 'Search'}</Button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Card>
          <CardContent>
            <div className="font-semibold">Logs</div>
            <div className="text-xs mt-2 max-h-40 overflow-auto bg-gray-50 p-2 rounded">
              {logs.length === 0 ? <div className="text-muted-foreground">No logs</div> : logs.map((l,idx)=>(<div key={idx} className="leading-snug">{l}</div>))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="font-semibold">Results ({results.length})</div>
            <div className="mt-2 text-xs max-h-96 overflow-auto">
              {results.length === 0 && <div className="text-muted-foreground">No results</div>}
              {results.map((r, idx) => (
                <div key={idx} className="mb-3 border p-2 rounded bg-white">
                  <div className="text-[11px] text-muted-foreground mb-1">Source: {r.source}</div>
                  <pre className="text-[11px] max-h-56 overflow-auto">{JSON.stringify(r.item, null, 2)}</pre>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
