import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Star,
  PlayCircle,
  Plus,
  CreditCard,
  GraduationCap,
  Code,
  Monitor,
  Brain,
  Target,
  Palette,
  Heart,
  Calculator,
  Users,
  Globe,
  Camera,
  Gavel,
  Lock,
} from "lucide-react";
import { apiFetch, apiFetchWithTimeout, apiUrl } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import InlineToast from "@/components/ui/InlineToast";
import { setLastAnsweredQuestion } from "@/lib/lastAnsweredQuestion";

interface Milestone {
  id?: string;
  topic?: string;
  objective?: string;
  week?: number;
  [key: string]: any;
}

interface Course {
  id: string;
  title: string;
  description: string;
  faculty: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  rating: number;
  progress?: number;
  icon: any;
  color: string;
  price: number;
  university: string;
  milestones?: Milestone[];
  locked?: boolean;
}

const milestoneDetailCache = new Map<string, { ts: number; detail: any }>();
const MILESTONE_CACHE_TTL = 1000 * 60 * 5; // 5 minutes

// Safely extract a human-readable message from API/AI response objects. Returns null when no suitable text found.
const extractMessage = (obj: any): string | null => {
  try {
    if (!obj) return null;
    // Prefer explicit aiQuestion tokens if present
    const aiQ =
      obj?.aiQuestion ??
      obj?.AIQuestion ??
      obj?.AIquestion ??
      obj?.ai_question ??
      (obj?.answer &&
        (obj.answer.aiQuestion ??
          obj.answer.AIQuestion ??
          obj.answer.ai_question));
    if (aiQ && typeof aiQ === "string" && aiQ.trim().length) {
      // strip surrounding quotes if present
      let s = aiQ.trim();
      if (
        (s.startsWith("'") && s.endsWith("'")) ||
        (s.startsWith('"') && s.endsWith('"'))
      ) {
        s = s.slice(1, -1).trim();
      }
      return s || null;
    }

    const fields = [
      "message",
      "error",
      "aiTask",
      "ai_task",
      "aiTaskText",
      "task",
      "prompt",
      "question",
      "questionText",
      "text",
      "answer",
      "Answer",
    ];
    for (const f of fields) {
      try {
        const v = obj?.[f];
        if (v && typeof v === "string" && v.trim().length) {
          const s = v.trim();
          // avoid returning giant JSON blobs
          if (s.startsWith("{") || s.startsWith("[")) continue;
          return s;
        }
        // sometimes answer is an object containing aiTask
        if (v && typeof v === "object") {
          const nested =
            v.aiQuestion ??
            v.aiTask ??
            v.task ??
            v.prompt ??
            v.question ??
            v.message ??
            v.error;
          if (nested && typeof nested === "string" && nested.trim().length) {
            const s2 = nested.trim();
            if (
              (s2.startsWith("'") && s2.endsWith("'")) ||
              (s2.startsWith('"') && s2.endsWith('"'))
            ) {
              return s2.slice(1, -1).trim();
            }
            if (s2.startsWith("{") || s2.startsWith("[")) continue;
            return s2;
          }
        }
      } catch (e) {}
    }
    // check common nested containers
    const nested = obj?.data ?? obj?.result ?? obj?.value ?? null;
    if (nested && typeof nested === "string" && nested.trim().length) {
      const s = nested.trim();
      if (s.startsWith("{") || s.startsWith("[")) return null;
      return s;
    }
    if (nested && typeof nested === "object") {
      for (const f of fields.concat(["aiQuestion", "AIQuestion"])) {
        try {
          const v = nested?.[f];
          if (v && typeof v === "string" && v.trim().length) {
            let s = v.trim();
            if (
              (s.startsWith("'") && s.endsWith("'")) ||
              (s.startsWith('"') && s.endsWith('"'))
            )
              s = s.slice(1, -1).trim();
            if (s.startsWith("{") || s.startsWith("[")) continue;
            return s;
          }
        } catch (e) {}
      }
    }
    return null;
  } catch (e) {
    return null;
  }
};

// Sanitize a message string by extracting concise follow-up tokens when possible.
const sanitizeMessage = (
  msg: string | null | undefined,
  raw?: any,
): string | null => {
  try {
    if (!msg) return null;
    let s = String(msg).trim();
    // if looks like JSON object or contains verbose keys, try to extract aiQuestion from raw
    const looksVerbose =
      s.startsWith("{") ||
      s.includes("conversationId") ||
      s.includes("taskAnswerId") ||
      s.length > 300;
    if (looksVerbose && raw) {
      const em = extractMessage(raw);
      if (em) return em;
      // attempt regex on stringified raw
      const j = typeof raw === "string" ? raw : JSON.stringify(raw);
      const m = j.match(/['"]?(follow[_-]up[_-]task[\w\.\-:]*)['"]?/i);
      if (m && m[1]) {
        const token = m[1];
        // If token looks like a technical identifier (contains dots/colons and no spaces), try to prettify it; otherwise ignore.
        const looksIdent = /^[\w\.\-:]+$/.test(token) && (token.includes('.') || token.includes(':'));
        if (!looksIdent) return token;
        const pretty = token
          .replace(/^follow[_-]up[_-]task[_-]*/i, '')
          .replace(/[_\.\-]+/g, ' ')
          .trim();
        if (pretty && pretty.length > 0 && /\s/.test(pretty)) return pretty;
        // otherwise ignore technical token and fall through to other extraction methods
      }
    }
    // strip surrounding quotes
    if (
      (s.startsWith("'") && s.endsWith("'")) ||
      (s.startsWith('"') && s.endsWith('"'))
    )
      s = s.slice(1, -1).trim();
    return s || null;
  } catch (e) {
    return msg ? String(msg) : null;
  }
};

// Expose helpers to clear or inspect milestone detail cache from other pages (safe no-op in SSR)

// small delay helper
const _delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// Poll the backend for the latest follow-up task for a given milestone id. Retries with exponential backoff.
const pollForLatestFollowUp = async (
  biographyMilestoneId: any | null,
  dialogMilestoneId?: any,
  attempts = 6,
  baseDelay = 300,
) => {
  const tryPaths = [
    "api/biography-milestones/task-answers",
    "biography-milestones/task-answers",
    "api/task-answers",
    "task-answers",
    "api/biography-milestones",
    "biography-milestones",
  ];
  for (let attempt = 0; attempt < attempts; attempt++) {
    for (const p of tryPaths) {
      try {
        const r = await apiFetch(p);
        if (!r || !r.ok) continue;
        const txt = await r.text().catch(() => "");
        let json: any = null;
        try {
          json = txt ? JSON.parse(txt) : null;
        } catch {
          json = txt;
        }
        const arr = Array.isArray(json)
          ? json
          : Array.isArray(json?.taskAnswers)
            ? json.taskAnswers
            : Array.isArray(json?.items)
              ? json.items
              : Array.isArray(json?.data)
                ? json.data
                : [];
        if (!arr || !arr.length) continue;

        // find a suitable record: prefer unanswered aiTask entries or explicit no-follow tokens
        for (const item of arr) {
          try {
            const txtTask = String(
              item?.aiTask ??
                item?.task ??
                item?.prompt ??
                item?.question ??
                "",
            ).trim();
            if (!txtTask) continue;
            const ans = String(item?.answer ?? item?.Answer ?? "").trim();
            // If answered, only accept if it explicitly indicates no follow-up
            if (ans && ans.length > 0) {
              const lower = txtTask.toLowerCase();
              const explicitNoFollow =
                lower.includes("no follow") ||
                lower.includes("no follow-up") ||
                lower.includes("no next task") ||
                lower.includes("follow_up_task") ||
                lower.includes("generate_task_follow_up");
              if (!explicitNoFollow) continue;
            }
            if (dialogMilestoneId || biographyMilestoneId) {
              const mids = [
                item?.biographyMilestoneId,
                item?.milestoneId,
                item?.id,
                item?.taskAnswerId,
              ];
              const matches = mids.some(
                (m) =>
                  m != null &&
                  String(m) ===
                    String(dialogMilestoneId ?? biographyMilestoneId),
              );
              if (!matches) continue;
            }
            return item;
          } catch (e) {
            continue;
          }
        }
      } catch (e) {
        continue;
      }
    }
    // exponential backoff
    try {
      await _delay(baseDelay * Math.pow(2, attempt));
    } catch (e) {
      /* ignore */
    }
  }
  return null;
};
try {
  (window as any).__clearMilestoneCache = (id?: string) => {
    try {
      if (!id) {
        milestoneDetailCache.clear();
        return true;
      }
      return milestoneDetailCache.delete(String(id));
    } catch (e) {
      return false;
    }
  };
  (window as any).__clearMilestoneCacheByTitle = (title?: string) => {
    try {
      if (!title) return false;
      const t = String(title).toLowerCase();
      for (const [k, v] of Array.from(milestoneDetailCache.entries())) {
        try {
          const cand = String(
            (v && v.detail && (v.detail.title || v.detail.topic)) || "",
          ).toLowerCase();
          if (cand && cand.includes(t)) {
            milestoneDetailCache.delete(k);
          }
        } catch (e) {}
      }
      return true;
    } catch (e) {
      return false;
    }
  };
  (window as any).__getMilestoneCacheKeys = () => {
    try {
      return Array.from(milestoneDetailCache.keys());
    } catch (e) {
      return [];
    }
  };
} catch (e) {
  // ignore in non-browser environments
}

const TwinCourses = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const autoOpenedRef = useRef(false);
  const [onlyShowCourseId, setOnlyShowCourseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("All Faculties");
  const [showPayment, setShowPayment] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("");

  // Milestone dialog state
  const [showMilestoneDialog, setShowMilestoneDialog] = useState(false);
  const [dialogMilestone, setDialogMilestone] = useState<Milestone | null>(
    null,
  );
  const [dialogResponse, setDialogResponse] = useState("");
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogDetailLoading, setDialogDetailLoading] = useState(false);
  const [inlineToastVisible, setInlineToastVisible] = useState(false);
  const [inlineToastMessage, setInlineToastMessage] = useState<string>("");
  const inlineToastTimerRef = useRef<number | null>(null);
  const showInlineToast = (msg: string) => {
    try {
      if (inlineToastTimerRef.current) {
        clearTimeout(inlineToastTimerRef.current);
        inlineToastTimerRef.current = null;
      }
      setInlineToastMessage(msg);
      setInlineToastVisible(true);
      inlineToastTimerRef.current = window.setTimeout(() => {
        try {
          setInlineToastVisible(false);
        } catch (e) {}
        inlineToastTimerRef.current = null;
      }, 10000);
    } catch (e) {
      console.debug("showInlineToast failed", e);
    }
  };

  const [lastFollowUp, setLastFollowUp] = useState<any | null>(null);
  // Message to display under the Seed task in the dialog (AI response or server error)
  const [dialogMessage, setDialogMessage] = useState<string | null>(null);

  // Submit the dialog response; reused by button click and Enter key
  const submitDialog = async () => {
    if (!dialogMilestone) return;
    if (!dialogResponse.trim()) return;

    const biographyMilestoneId =
      dialogMilestone.id ?? dialogMilestone.milestoneId ?? "";
    const payload: Record<string, any> = {
      biographyMilestoneId,
      conversationId: null,
      parentTaskAnswerId: null,
      aiTask: "",
      answer: dialogResponse || "",
      inference: "",
    };

    try {
      // Optimistic UI: capture and apply user's response immediately so submit feels instant
      const userResponseOptimistic = dialogResponse;
      // Preserve the original task so we can restore it if AI generation is unclear
      const originalTask =
        dialogMilestone?.task ??
        dialogMilestone?.seedTask ??
        dialogMilestone?.question ??
        "";
      try {
        setDialogResponse("");
      } catch (e) {
        console.debug("clear dialog response failed", e);
      }
      // Do NOT overwrite the original seed task. Only mark milestone completed optimistically.
      setDialogMilestone((prev) =>
        prev
          ? { ...prev, completed: true, completedAt: new Date().toISOString() }
          : prev,
      );
      setSelectedCourse((prev) =>
        prev && dialogMilestone
          ? {
              ...prev,
              milestones: (prev.milestones || []).map((m) =>
                String(m.id) === String(dialogMilestone.id)
                  ? { ...m, completed: true }
                  : m,
              ),
            }
          : prev,
      );

      // Fire network request and wait so DB polling reliably runs
      await (async () => {
        setDialogLoading(true);
        try {
          const res = await apiFetch(
            "api/biography-milestones/generate-follow-up-task",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(payload),
            },
          );

          let text = "";
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          let data: any = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }

          if (!res.ok) {
            const serverMsg = String(
              (data && (data.message || data.error)) ||
                text ||
                `HTTP ${res.status}`,
            ).trim();
            console.warn("Background submit failed: " + serverMsg);
            const lower = serverMsg.toLowerCase();
            // If server explicitly says there's no follow-up, show it in the dialog. Otherwise show the message under the seed task as an error
            if (
              serverMsg &&
              (lower.includes("no follow") ||
                lower.includes("no follow-up") ||
                lower.includes("no next task") ||
                lower.includes("no follow up task"))
            ) {
              try {
                setLastFollowUp({
                  id: null,
                  biographyMilestoneId: biographyMilestoneId,
                  aiTask: serverMsg,
                  createdAt: new Date().toISOString(),
                  raw: data ?? text,
                });
              } catch (e) {}
              try {
                setDialogMessage(sanitizeMessage(serverMsg, data));
              } catch (e) {}
              // background DB fetch to replace message when latest AI question is available
              (async () => {
                try {
                  const found = await pollForLatestFollowUp(
                    biographyMilestoneId,
                    dialogMilestone?.id ?? null,
                    6,
                    300,
                  );
                  if (found) {
                    const chosen = {
                      id: found?.id ?? found?.taskAnswerId ?? null,
                      biographyMilestoneId: found?.biographyMilestoneId ?? null,
                      aiTask:
                        found?.aiTask ??
                        found?.task ??
                        found?.prompt ??
                        found?.question ??
                        null,
                      createdAt:
                        found?.createdAt ??
                        found?.created ??
                        new Date().toISOString(),
                      raw: found,
                    };
                    try {
                      setLastFollowUp(chosen);
                    } catch (e) {}
                    try {
                      const dm = extractMessage(chosen) || null;
                      setDialogMessage(sanitizeMessage(dm, chosen.raw));
                    } catch (e) {}
                  } else {
                    // if initial poll failed, try retriggering the agent a couple times then poll again
                    try {
                      let retrFound = null;
                      for (let rt = 0; rt < 2 && !retrFound; rt++) {
                        try {
                          await _delay(500 * (rt + 1));
                        } catch (e) {}
                        try {
                          await apiFetch(
                            "api/biography-milestones/generate-follow-up-task",
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Accept: "application/json",
                              },
                              body: JSON.stringify(payload),
                            },
                          );
                        } catch (e) {}
                        retrFound = await pollForLatestFollowUp(
                          biographyMilestoneId,
                          dialogMilestone?.id ?? null,
                          6,
                          300,
                        );
                      }
                      if (retrFound) {
                        const chosen = {
                          id: retrFound?.id ?? retrFound?.taskAnswerId ?? null,
                          biographyMilestoneId:
                            retrFound?.biographyMilestoneId ?? null,
                          aiTask:
                            retrFound?.aiTask ??
                            retrFound?.task ??
                            retrFound?.prompt ??
                            retrFound?.question ??
                            null,
                          createdAt:
                            retrFound?.createdAt ??
                            retrFound?.created ??
                            new Date().toISOString(),
                          raw: retrFound,
                        };
                        try {
                          setLastFollowUp(chosen);
                        } catch (e) {}
                        try {
                          const dm = extractMessage(chosen) || null;
                          setDialogMessage(sanitizeMessage(dm, chosen.raw));
                        } catch (e) {}
                      }
                    } catch (e) {
                      console.debug("retrigger background db fetch failed", e);
                    }
                  }
                } catch (e) {
                  console.debug("background db fetch failed", e);
                }
              })();
            } else {
              try {
                setDialogMessage(
                  sanitizeMessage(serverMsg || `HTTP ${res.status}`, data),
                );
              } catch (e) {
                console.debug("dialog message fail", e);
              }
            }
            // keep optimistic UI; notify user non-blocking
            return;
          }

          // Extract ai question if available
          let answerObj: any = null;
          let aiQuestion: string | undefined;
          const candidates = [
            data,
            data?.data,
            data?.result,
            data?.value,
          ].filter(Boolean);
          for (const c of candidates) {
            if (!c) continue;
            if (c.answer) {
              answerObj = c.answer;
              break;
            }
            if (c.Answer) {
              answerObj = c.Answer;
              break;
            }
            if (
              c.taskAnswerId ||
              c.TaskAnswerId ||
              c.biographyMilestoneId ||
              c.BiographyMilestoneId
            ) {
              answerObj = c;
              break;
            }
            if (c.value && (c.value.answer || c.value.Answer)) {
              answerObj = c.value.answer || c.value.Answer;
              break;
            }
          }
          if (!answerObj && data?.Answer) answerObj = data.Answer;
          if (!answerObj && data?.answer) answerObj = data.answer;
          aiQuestion =
            data?.aiQuestion ??
            data?.AIQuestion ??
            data?.AIquestion ??
            answerObj?.aiTask ??
            answerObj?.AITask ??
            undefined;

          const created = answerObj ?? data ?? null;
          const normalized = created
            ? {
                id:
                  created?.id ??
                  created?.taskAnswerId ??
                  created?.TaskAnswerId ??
                  null,
                biographyMilestoneId:
                  created?.biographyMilestoneId ??
                  created?.BiographyMilestoneId ??
                  biographyMilestoneId,
                aiTask:
                  aiQuestion ?? created?.aiTask ?? created?.AITask ?? null,
                answer: created?.answer ?? created?.Answer ?? null,
                inference: created?.inference ?? null,
                conversationId: created?.conversationId ?? null,
                parentTaskAnswerId: created?.parentTaskAnswerId ?? null,
                raw: created,
              }
            : null;

          const aiText = normalized?.aiTask
            ? String(normalized.aiTask).trim()
            : "";
          const ansText = normalized?.answer
            ? String(normalized.answer).trim()
            : "";
          const lowerAi = aiText.toLowerCase();

          // If the AI explicitly indicates there is no follow-up task, surface that message to the UI
          try {
            const serverMsg =
              String(data?.message ?? data?.error ?? "").trim() || "";
            const serverMsgLower = serverMsg.toLowerCase();
            if (
              (aiText &&
                (lowerAi.includes("no follow") ||
                  lowerAi.includes("no follow-up") ||
                  lowerAi.includes("no next task") ||
                  lowerAi.includes("no follow up task"))) ||
              (serverMsgLower &&
                (serverMsgLower.includes("no follow") ||
                  serverMsgLower.includes("no follow-up") ||
                  serverMsgLower.includes("no next task") ||
                  serverMsgLower.includes("no follow up task")))
            ) {
              const display = serverMsg || aiText || "No follow up task";
              try {
                setLastFollowUp({
                  id: null,
                  biographyMilestoneId:
                    normalized?.biographyMilestoneId ?? biographyMilestoneId,
                  aiTask: display,
                  createdAt: new Date().toISOString(),
                  raw: data,
                });
              } catch (e) {}
              try {
                setDialogMessage(sanitizeMessage(display, data));
              } catch (e) {}
              // attempt background DB fetch and replace dialogMessage when found
              (async () => {
                try {
                  const tryPaths = [
                    "api/biography-milestones/task-answers",
                    "biography-milestones/task-answers",
                    "api/task-answers",
                    "task-answers",
                    "api/biography-milestones",
                    "biography-milestones",
                  ];
                  let found = null;
                  for (const p of tryPaths) {
                    try {
                      const r = await apiFetch(p);
                      if (!r || !r.ok) continue;
                      const txt = await r.text().catch(() => "");
                      let json = null;
                      try {
                        json = txt ? JSON.parse(txt) : null;
                      } catch {
                        json = txt;
                      }
                      const arr = Array.isArray(json)
                        ? json
                        : Array.isArray(json?.taskAnswers)
                          ? json.taskAnswers
                          : Array.isArray(json?.items)
                            ? json.items
                            : Array.isArray(json?.data)
                              ? json.data
                              : [];
                      if (!arr || !arr.length) continue;
                      for (const item of arr) {
                        try {
                          const txtTask = String(
                            item?.aiTask ??
                              item?.task ??
                              item?.prompt ??
                              item?.question ??
                              "",
                          ).trim();
                          const ans = String(
                            item?.answer ?? item?.Answer ?? "",
                          ).trim();
                          if (!txtTask) continue;
                          if (ans && ans.length > 0) {
                            const lower = txtTask.toLowerCase();
                            const explicitNoFollow =
                              lower.includes("no follow") ||
                              lower.includes("no follow-up") ||
                              lower.includes("no next task") ||
                              lower.includes("follow_up_task");
                            if (!explicitNoFollow) continue;
                          }
                          if (normalized?.biographyMilestoneId) {
                            const mids = [
                              item?.biographyMilestoneId,
                              item?.milestoneId,
                              item?.id,
                              item?.taskAnswerId,
                            ];
                            const matches = mids.some(
                              (m) =>
                                m != null &&
                                String(m) ===
                                  String(normalized?.biographyMilestoneId),
                            );
                            if (!matches) continue;
                          }
                          found = item;
                          break;
                        } catch (e) {
                          continue;
                        }
                      }
                      if (found) break;
                    } catch (e) {
                      continue;
                    }
                  }
                  if (found) {
                    const chosen = {
                      id: found?.id ?? found?.taskAnswerId ?? null,
                      biographyMilestoneId: found?.biographyMilestoneId ?? null,
                      aiTask:
                        found?.aiTask ??
                        found?.task ??
                        found?.prompt ??
                        found?.question ??
                        null,
                      createdAt:
                        found?.createdAt ??
                        found?.created ??
                        new Date().toISOString(),
                      raw: found,
                    };
                    try {
                      setLastFollowUp(chosen);
                    } catch (e) {}
                    try {
                      const dm = extractMessage(chosen) || null;
                      setDialogMessage(sanitizeMessage(dm, chosen.raw));
                    } catch (e) {}
                  }
                } catch (e) {
                  console.debug("background db fetch failed", e);
                }
              })();
              return;
            }
          } catch (e) {
            /* ignore detection errors */
          }

          const isUnclear =
            !normalized ||
            !aiText;

          if (isUnclear) {
            // If server provided an explicit message, surface that as the follow-up instead of a transient toast
            const serverMsg = String(
              (data && (data.message || data.error)) || "",
            ).trim();
            if (serverMsg) {
              try {
                setLastFollowUp({
                  id: null,
                  biographyMilestoneId: biographyMilestoneId,
                  aiTask: serverMsg,
                  createdAt: new Date().toISOString(),
                  raw: data,
                });
              } catch (e) {}
              try {
                setDialogMessage(sanitizeMessage(serverMsg, data));
              } catch (e) {}
              // background DB attempt to get latest AI question and replace message when available
              (async () => {
                try {
                  const found = await pollForLatestFollowUp(
                    biographyMilestoneId,
                    dialogMilestone?.id ?? null,
                    6,
                    300,
                  );
                  if (found) {
                    const chosen = {
                      id: found?.id ?? found?.taskAnswerId ?? null,
                      biographyMilestoneId: found?.biographyMilestoneId ?? null,
                      aiTask:
                        found?.aiTask ??
                        found?.task ??
                        found?.prompt ??
                        found?.question ??
                        null,
                      createdAt:
                        found?.createdAt ??
                        found?.created ??
                        new Date().toISOString(),
                      raw: found,
                    };
                    try {
                      setLastFollowUp(chosen);
                    } catch (e) {}
                    try {
                      const dm = extractMessage(chosen) || null;
                      setDialogMessage(sanitizeMessage(dm, chosen.raw));
                    } catch (e) {}
                  } else {
                    try {
                      let retrFound = null;
                      for (let rt = 0; rt < 2 && !retrFound; rt++) {
                        try {
                          await _delay(500 * (rt + 1));
                        } catch (e) {}
                        try {
                          await apiFetch(
                            "api/biography-milestones/generate-follow-up-task",
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Accept: "application/json",
                              },
                              body: JSON.stringify(payload),
                            },
                          );
                        } catch (e) {}
                        retrFound = await pollForLatestFollowUp(
                          biographyMilestoneId,
                          dialogMilestone?.id ?? null,
                          6,
                          300,
                        );
                      }
                      if (retrFound) {
                        const chosen = {
                          id: retrFound?.id ?? retrFound?.taskAnswerId ?? null,
                          biographyMilestoneId:
                            retrFound?.biographyMilestoneId ?? null,
                          aiTask:
                            retrFound?.aiTask ??
                            retrFound?.task ??
                            retrFound?.prompt ??
                            retrFound?.question ??
                            null,
                          createdAt:
                            retrFound?.createdAt ??
                            retrFound?.created ??
                            new Date().toISOString(),
                          raw: retrFound,
                        };
                        try {
                          setLastFollowUp(chosen);
                        } catch (e) {}
                        try {
                          const dm = extractMessage(chosen) || null;
                          setDialogMessage(sanitizeMessage(dm, chosen.raw));
                        } catch (e) {}
                      }
                    } catch (e) {
                      console.debug("retrigger background db fetch failed", e);
                    }
                  }
                } catch (e) {
                  console.debug("background db fetch failed", e);
                }
              })();
              return;
            }

            // show message under seed task when there's truly no server message
            try {
              setDialogMessage(
                sanitizeMessage(
                  text || "AI returned an unclear response",
                  data,
                ),
              );
            } catch (e) {
              console.debug("dialog message failed", e);
            }

            // restore original task and mark not completed
            try {
              setDialogMilestone((prev) =>
                prev ? { ...prev, task: originalTask, completed: false } : prev,
              );
            } catch (e) {}
            try {
              setSelectedCourse((prev) =>
                prev && dialogMilestone
                  ? {
                      ...prev,
                      milestones: (prev.milestones || []).map((m) =>
                        String(m.id) === String(dialogMilestone.id)
                          ? { ...m, task: originalTask, completed: false }
                          : m,
                      ),
                    }
                  : prev,
              );
            } catch (e) {}

            // attempt to fetch the latest follow-up from the server as a fallback so the UI still shows the next task
            (async () => {
              try {
                const found = await pollForLatestFollowUp(
                  null,
                  dialogMilestone?.id ?? null,
                  6,
                  300,
                );
                if (found) {
                  const chosen = {
                    id: found?.id ?? found?.taskAnswerId ?? null,
                    biographyMilestoneId: found?.biographyMilestoneId ?? null,
                    aiTask:
                      found?.aiTask ??
                      found?.task ??
                      found?.prompt ??
                      found?.question ??
                      null,
                    createdAt:
                      found?.createdAt ??
                      found?.created ??
                      new Date().toISOString(),
                    raw: found,
                  };
                  try {
                    setLastFollowUp(chosen);
                  } catch (e) {}
                  try {
                    setLastAnsweredQuestion(null);
                  } catch (e) {}
                  try {
                    const dm = extractMessage(chosen) || null;
                    setDialogMessage(sanitizeMessage(dm, chosen.raw));
                  } catch (e) {}
                } else {
                  try {
                    let retrFound = null;
                    for (let rt = 0; rt < 2 && !retrFound; rt++) {
                      try {
                        await _delay(500 * (rt + 1));
                      } catch (e) {}
                      try {
                        await apiFetch(
                          "api/biography-milestones/generate-follow-up-task",
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Accept: "application/json",
                            },
                            body: JSON.stringify(payload),
                          },
                        );
                      } catch (e) {}
                      retrFound = await pollForLatestFollowUp(
                        null,
                        dialogMilestone?.id ?? null,
                        6,
                        300,
                      );
                    }
                    if (retrFound) {
                      const chosen = {
                        id: retrFound?.id ?? retrFound?.taskAnswerId ?? null,
                        biographyMilestoneId:
                          retrFound?.biographyMilestoneId ?? null,
                        aiTask:
                          retrFound?.aiTask ??
                          retrFound?.task ??
                          retrFound?.prompt ??
                          retrFound?.question ??
                          null,
                        createdAt:
                          retrFound?.createdAt ??
                          retrFound?.created ??
                          new Date().toISOString(),
                        raw: retrFound,
                      };
                      try {
                        setLastFollowUp(chosen);
                      } catch (e) {}
                      try {
                        setLastAnsweredQuestion(null);
                      } catch (e) {}
                      try {
                        const dm = extractMessage(chosen) || null;
                        setDialogMessage(sanitizeMessage(dm, chosen.raw));
                      } catch (e) {}
                    } else {
                      // no follow-ups found in DB - if server sent a message surface it as follow-up, otherwise show a toast
                      const serverMsg = String(
                        (data && (data.message || data.error)) || "",
                      ).trim();
                      if (serverMsg) {
                        try {
                          setLastFollowUp({
                            id: null,
                            biographyMilestoneId: biographyMilestoneId,
                            aiTask: serverMsg,
                            createdAt: new Date().toISOString(),
                            raw: data,
                          });
                        } catch (e) {}
                      } else {
                        try {
                          showInlineToast(
                            "No follow-up task found in database",
                          );
                        } catch (e) {
                          console.debug("inline toast failed", e);
                        }
                      }
                    }
                  } catch (e) {
                    console.debug("retrigger background db fetch failed", e);
                  }
                }
              } catch (e) {
                console.debug("fallback fetchLatestFollowUp failed", e);
              }
            })();

            return;
          }

          if (normalized) {
            setLastFollowUp(normalized);
            try {
              const dm = extractMessage(normalized) || null;
              setDialogMessage(sanitizeMessage(dm, normalized?.raw ?? data));
            } catch (e) {}
          }

          // Record that the user answered the dialog's milestone question
          try {
            setLastAnsweredQuestion(
              dialogMilestone?.task ?? dialogMilestone?.question ?? null,
            );
          } catch (e) {}

          const newTaskText =
            aiQuestion ??
            answerObj?.Answer ??
            answerObj?.answer ??
            userResponseOptimistic;
          // Update with AI-refined task text
          setDialogMilestone((prev) =>
            prev
              ? {
                  ...prev,
                  task: newTaskText,
                  aiTask: newTaskText,
                  completed: true,
                }
              : prev,
          );
          setSelectedCourse((prev) =>
            prev && dialogMilestone
              ? {
                  ...prev,
                  milestones: (prev.milestones || []).map((m) =>
                    String(m.id) === String(dialogMilestone.id)
                      ? {
                          ...m,
                          task: newTaskText,
                          aiTask: newTaskText,
                          completed: true,
                        }
                      : m,
                  ),
                }
              : prev,
          );
          try {
            setDialogMessage(sanitizeMessage(newTaskText));
          } catch (e) {}
        } catch (err) {
          console.error("Background submit failed", err);
        } finally {
          setDialogLoading(false);
        }
      })();
    } catch (err) {
      console.error("Submit milestone response failed", err);
      alert("Network error while submitting response");
    } finally {
      setDialogLoading(false);
    }
  };

  // Fetch milestone detail directly from canonical endpoint with no caching and no fallbacks
  const fetchMilestoneDetail = async (key: string) => {
    const k = String(key);
    if (!k) return null;

    // Return cached value if fresh
    try {
      const cached = milestoneDetailCache.get(k);
      if (cached && Date.now() - cached.ts < MILESTONE_CACHE_TTL) {
        return cached.detail;
      }
    } catch (e) {
      // ignore cache errors
    }

    try {
      const path = `api/biography-milestones/milestones/${encodeURIComponent(k)}`;
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const res =
        typeof apiFetchWithTimeout === "function"
          ? await apiFetchWithTimeout(path, { method: "GET" }, 30000)
          : await apiFetch(path);
      if (!res || !res.ok) return null;
      let json: any = null;
      try {
        json = await res.json().catch(() => null);
      } catch {
        json = null;
      }
      const obj = json?.data ?? json?.result ?? json?.value ?? json;
      if (!obj) return null;

      const detail = {
        objective:
          obj.objective ??
          obj.description ??
          obj.objectiveText ??
          obj.goal ??
          obj.objectives ??
          undefined,
        task:
          obj.task ??
          obj.seedTask ??
          obj.question ??
          obj.taskDescription ??
          obj.tasks ??
          undefined,
      };

      if (
        !detail.objective &&
        !detail.task &&
        Array.isArray(obj) &&
        obj.length
      ) {
        const first = obj[0];
        const fallback = {
          objective:
            first.objective ??
            first.description ??
            first.objectiveText ??
            first.goal ??
            undefined,
          task:
            first.task ??
            first.seedTask ??
            first.question ??
            first.taskDescription ??
            undefined,
        };
        try {
          milestoneDetailCache.set(k, { ts: Date.now(), detail: fallback });
        } catch (e) {
          /* ignore */
        }
        return fallback;
      }

      const result = detail.objective || detail.task ? detail : null;
      try {
        milestoneDetailCache.set(k, { ts: Date.now(), detail: result });
      } catch (e) {
        /* ignore */
      }
      return result;
    } catch (err) {
      console.debug("fetchMilestoneDetail failed", err);
      return null;
    }
  };

  // Try to fetch biography milestones for a specific course and attach to it
  const fetchAndAttachMilestonesForCourse = async (course: Course) => {
    try {
      const res = await apiFetch("biography-milestones");
      if (!res || !res.ok) return null;
      const bioBody = await res.json().catch(() => null);
      const bioArr: any[] = Array.isArray(bioBody) ? bioBody : [];

      const bioMilestones: any[] = [];
      const bioCourseMap: Record<string, any[]> = {};

      for (const b of bioArr) {
        if (
          b &&
          (Array.isArray(b.milestones) || b.milestoneIds || b.milestoneTitles)
        ) {
          const aid = String(
            b.adultCourseId ??
              b.courseId ??
              (b.adultCourse &&
                (b.adultCourse.id ?? b.adultCourse.adultCourseId)) ??
              "",
          );
          const list = Array.isArray(b.milestones)
            ? b.milestones
            : Array.isArray(b.milestoneTitles)
              ? b.milestoneTitles.map((t: any, i: number) => ({
                  milestoneId: `title-${i}`,
                  title: t,
                }))
              : [];
          bioCourseMap[aid] = (bioCourseMap[aid] || []).concat(
            list.map((m: any) => ({
              id: String(m.milestoneId ?? m.id ?? m._id ?? ""),
              title: m.title ?? m.title ?? m.topic ?? m.name ?? String(m),
              raw: m,
            })),
          );
          continue;
        }
        const mid = String(b.id ?? b.milestoneId ?? b._id ?? "");
        const title = b.title ?? b.topic ?? b.name ?? "";
        const aid =
          b.adultCourseId ??
          b.courseId ??
          (b.adultCourse
            ? (b.adultCourse.id ?? b.adultCourse.adultCourseId)
            : undefined);
        bioMilestones.push({ id: mid, title, adultCourseId: aid, raw: b });
      }

      const candidates = [
        course.adultCourseId,
        course.courseId,
        course.id,
        course.adultCourse &&
          (course.adultCourse.id ?? course.adultCourse.adultCourseId),
      ]
        .filter(Boolean)
        .map((x: any) => String(x));

      let matchedMilestones: any[] = [];
      for (const c of candidates) {
        if (bioCourseMap[String(c)])
          matchedMilestones = matchedMilestones.concat(bioCourseMap[String(c)]);
      }
      if (!matchedMilestones.length) {
        matchedMilestones = bioMilestones
          .filter(
            (b) =>
              b.adultCourseId &&
              candidates.some((c) => String(b.adultCourseId) === String(c)),
          )
          .map((m) => ({ id: m.id, title: m.title, raw: m.raw }));
      }

      const milestones = matchedMilestones.length
        ? matchedMilestones.map((m: any, i: number) => ({
            id: String(m.id ?? m.milestoneId ?? `m-${i}`),
            topic: m.title ?? m.topic ?? m.name ?? m.raw?.title ?? String(m),
            ...m.raw,
          }))
        : null;

      if (milestones && milestones.length) {
        const enriched = { ...course, milestones } as Course;
        setSelectedCourse(enriched);
        setCourses((prev) =>
          prev.map((c) => (c.id === enriched.id ? enriched : c)),
        );
        return enriched;
      }

      return null;
    } catch (err) {
      console.debug("fetchAndAttachMilestonesForCourse failed", err);
      return null;
    }
  };

  const openMilestoneDialog = (module: any) => {
    // Immediately show dialog with available module data for snappy UX
    setDialogMilestone({ ...module });
    setDialogMessage(null);
    setShowMilestoneDialog(true);
    const id = module.id ?? module.milestoneId ?? module._id ?? null;
    if (!id) return;
    const key = String(id);

    // Fetch details using cached helper for faster loads
    (async () => {
      setDialogDetailLoading(true);
      try {
        const detail = await fetchMilestoneDetail(key);
        if (detail) {
          setDialogMilestone(
            (prev) => ({ ...(prev || {}), ...detail }) as Milestone,
          );
        }
      } catch (e) {
        console.debug("fetchMilestoneDetail failed in openMilestoneDialog", e);
      } finally {
        setDialogDetailLoading(false);
      }
    })();
  };

  const faculties = [
    "All Faculties",
    "Technology & Engineering",
    "Business & Management",
    "Arts & Humanities",
    "Health & Medicine",
    "Natural Sciences",
  ];

  // Optimistic placeholder course list shown immediately while backend loads
  const initialCourses: Course[] = [
    {
      id: "business-administration-management",
      title: "Business Administration / Management",
      description: "",
      faculty: "Professional Studies",
      level: "Intermediate",
      duration: "Self-paced",
      rating: 4.5,
      icon: BookOpen,
      color: "from-blue-500 to-cyan-500",
      price: 45,
      university: "Anansi University",
      milestones: [],
    },
    {
      id: "project-management",
      title: "Project Management",
      description: "",
      faculty: "Professional Studies",
      level: "Intermediate",
      duration: "Self-paced",
      rating: 4.5,
      icon: BookOpen,
      color: "from-green-500 to-emerald-500",
      price: 45,
      university: "Anansi University",
      milestones: [],
    },
    {
      id: "human-resource-management",
      title: "Human Resource Management",
      description: "",
      faculty: "Professional Studies",
      level: "Intermediate",
      duration: "Self-paced",
      rating: 4.5,
      icon: BookOpen,
      color: "from-purple-500 to-pink-500",
      price: 45,
      university: "Anansi University",
      milestones: [],
    },
    {
      id: "marketing-advertising",
      title: "Marketing & Advertising",
      description: "",
      faculty: "Professional Studies",
      level: "Intermediate",
      duration: "Self-paced",
      rating: 4.5,
      icon: BookOpen,
      color: "from-orange-500 to-red-500",
      price: 45,
      university: "Anansi University",
      milestones: [],
    },
    {
      id: "entrepreneurship",
      title: "Entrepreneurship",
      description: "",
      faculty: "Professional Studies",
      level: "Intermediate",
      duration: "Self-paced",
      rating: 4.5,
      icon: BookOpen,
      color: "from-indigo-500 to-blue-500",
      price: 45,
      university: "Anansi University",
      milestones: [],
    },
    {
      id: "personality-test-course",
      title: "Personality Test",
      description:
        "A short self-assessment to help your twin learn your personality and preferences.",
      faculty: "Professional Studies",
      level: "Beginner",
      duration: "Self-paced",
      rating: 4.5,
      icon: Brain,
      color: "from-purple-500 to-indigo-500",
      price: 0,
      university: "Anansi University",
      milestones: [],
    },
  ];

  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [coursesLoading, setCoursesLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    const loadRealCourses = async () => {
      setCoursesLoading(true);
      try {
        // Use timed fetch to fail fast and avoid long blocking
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        const res =
          typeof apiFetchWithTimeout === "function"
            ? await apiFetchWithTimeout("api/courses", {}, 15000)
            : await apiFetch("api/courses");
        if (!res || !res.ok) {
          console.debug(
            "Failed to fetch real courses",
            res ? res.status : "no response",
          );
          // keep optimistic placeholders if backend fails
          return;
        }
        const data = await res.json().catch(() => null);
        if (!Array.isArray(data) || data.length === 0) {
          console.debug("No courses returned from API");
          return;
        }

        // Map all courses and hardcode pricing: $45 for every course except the 21st (index 20) which is free
        const mapped = data.map((item: any, idx: number) => ({
          id: String(item.id ?? item.courseId ?? `remote-${idx}`),
          title:
            item.title || item.name || item.courseName || `Course ${idx + 1}`,
          description: item.description || item.summary || "",
          faculty: item.faculty || item.category || "Professional Studies",
          level:
            item.level === "Intermediate" || item.level === "Advanced"
              ? item.level
              : "Intermediate",
          duration: item.duration || "Self-paced",
          rating: Number(item.rating ?? 4.5),
          progress: item.progress ? Number(item.progress) : undefined,
          icon: (item.icon as any) || BookOpen,
          color: item.color || "from-blue-500 to-blue-600",
          // Prices are hardcoded: all courses $45 except the 21st course which is free
          price: idx === 20 ? 0 : 45,
          university: item.university || "Anansi University",
          // Prefer backend-provided milestones array (each milestone may include id, title/topic, objective, etc.)
          milestones: Array.isArray(item.milestones)
            ? item.milestones.map((m: any) => ({
                id: String(m.id ?? m.milestoneId ?? m._id ?? m),
                topic:
                  m.title ||
                  m.topic ||
                  m.name ||
                  m.objective ||
                  m.description ||
                  String(m.week ?? m),
                ...m,
              }))
            : Array.isArray(item.milestoneTitles)
              ? item.milestoneTitles.map((t: any, i: number) => ({
                  id: `title-${i}`,
                  topic: String(t),
                }))
              : [],
          locked: Boolean(item.locked ?? false),
        }));

        if (!mounted) return;

        // Enrich mapped courses by fetching biography milestones and matching by adultCourseId/courseId
        try {
          const bioRes = await apiFetch("biography-milestones");
          const bioBody = bioRes.ok
            ? await bioRes.json().catch(() => null)
            : null;
          const bioArr: any[] = Array.isArray(bioBody) ? bioBody : [];

          // Two possible shapes from 'biography-milestones' endpoint:
          // 1) Flat list of milestone objects with adultCourseId per milestone
          // 2) Course wrapper objects with adultCourseId and a milestones array (the payload you provided)

          const bioMilestones: any[] = [];
          const bioCourseMap: Record<string, any[]> = {};

          for (const b of bioArr) {
            // Course wrapper shape
            if (
              b &&
              (Array.isArray(b.milestones) ||
                b.milestoneIds ||
                b.milestoneTitles)
            ) {
              const aid = String(
                b.adultCourseId ??
                  b.courseId ??
                  (b.adultCourse &&
                    (b.adultCourse.id ?? b.adultCourse.adultCourseId)) ??
                  "",
              );
              const list = Array.isArray(b.milestones)
                ? b.milestones
                : Array.isArray(b.milestoneTitles)
                  ? b.milestoneTitles.map((t: any, i: number) => ({
                      milestoneId: `title-${i}`,
                      title: t,
                    }))
                  : [];
              bioCourseMap[aid] = (bioCourseMap[aid] || []).concat(
                list.map((m: any) => ({
                  id: String(m.milestoneId ?? m.id ?? m._id ?? ""),
                  title: m.title ?? m.title ?? m.topic ?? m.name ?? String(m),
                  raw: m,
                })),
              );
              continue;
            }

            // Flat milestone shape
            const mid = String(b.id ?? b.milestoneId ?? b._id ?? "");
            const title = b.title ?? b.topic ?? b.name ?? "";
            const aid =
              b.adultCourseId ??
              b.courseId ??
              (b.adultCourse
                ? (b.adultCourse.id ?? b.adultCourse.adultCourseId)
                : undefined);
            bioMilestones.push({ id: mid, title, adultCourseId: aid, raw: b });
          }

          const enrichedMapped = mapped.map((courseItem: any) => {
            const candidates = [
              courseItem.adultCourseId,
              courseItem.courseId,
              courseItem.id,
              courseItem.adultCourse &&
                (courseItem.adultCourse.id ??
                  courseItem.adultCourse.adultCourseId),
            ]
              .filter(Boolean)
              .map((x: any) => String(x));

            // First try course-wrapped milestones
            let matchedMilestones: any[] = [];
            for (const c of candidates) {
              if (bioCourseMap[String(c)]) {
                matchedMilestones = matchedMilestones.concat(
                  bioCourseMap[String(c)],
                );
              }
            }

            // Fallback to flat milestones
            if (!matchedMilestones.length) {
              matchedMilestones = bioMilestones
                .filter(
                  (b) =>
                    b.adultCourseId &&
                    candidates.some(
                      (c) => String(b.adultCourseId) === String(c),
                    ),
                )
                .map((m) => ({ id: m.id, title: m.title, raw: m.raw }));
            }

            const milestones = matchedMilestones.length
              ? matchedMilestones.map((m: any, i: number) => ({
                  id: String(m.id ?? m.milestoneId ?? `m-${i}`),
                  topic:
                    m.title ?? m.topic ?? m.name ?? m.raw?.title ?? String(m),
                  ...m.raw,
                }))
              : Array.isArray(courseItem.milestones)
                ? courseItem.milestones
                : [];

            return { ...courseItem, milestones };
          });

          // Replace placeholder list with the full enriched list from the API
          setCourses(enrichedMapped);

          // Prefetch milestone details for better perceived performance.
          // Stagger and limit concurrency so we don't overwhelm the network or backend.
          try {
            const allPrefetchIds: string[] = [];
            for (const courseItem of enrichedMapped) {
              if (!courseItem?.milestones || !courseItem.milestones.length)
                continue;
              const ids = courseItem.milestones.map((m: any) => String(m.id));
              // prefer first few but also include more for smoother UX
              allPrefetchIds.push(...ids.slice(0, 20));
            }

            const concurrency = 10;
            let idx = 0;
            (async () => {
              const workers: Promise<void>[] = [];
              const runNext = async () => {
                if (idx >= allPrefetchIds.length) return;
                const id = allPrefetchIds[idx++];
                try {
                  await fetchMilestoneDetail(id);
                } catch (e) {
                  /* ignore */
                }
                await new Promise((r) => setTimeout(r, 20)); // reduced throttle for faster prefetch
                return runNext();
              };
              for (let i = 0; i < concurrency; i++) workers.push(runNext());
              await Promise.allSettled(workers);
            })();
          } catch (e) {
            // non-blocking
          }
        } catch (err) {
          console.warn(
            "Failed to enrich courses with biography milestones",
            err,
          );
          // Replace placeholder list with the full mapped list from the API
          setCourses(mapped);
        }
      } catch (err) {
        console.error("Error loading real courses", err);
      } finally {
        setCoursesLoading(false);
      }
    };

    loadRealCourses();
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-open specific course when navigated with state or query param
  useEffect(() => {
    try {
      const s: any = (location && (location as any).state) || null;
      const params = new URLSearchParams(location.search);
      const openId =
        (s && s.openCourseId) ||
        params.get("open") ||
        params.get("openCourseId");
      const openTitle = params.get("openCourseTitle");
      if (!openId && !openTitle) {
        // clear if no openId/title
        setOnlyShowCourseId(null);
        return;
      }
      // If openId present prefer it, otherwise use openTitle (title string)
      setOnlyShowCourseId(String(openId ?? openTitle));
    } catch (e) {
      // ignore
    }
  }, [location]);

  // Filter courses — if onlyShowCourseId is set, show only that course
  const filteredCourses = onlyShowCourseId
    ? courses.filter(
        (c) =>
          String(c.id) === String(onlyShowCourseId) ||
          String(c.title ?? "").toLowerCase() ===
            String(onlyShowCourseId).toLowerCase(),
      )
    : courses.filter((course) => {
        const matchesSearch = course.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const matchesFaculty =
          selectedFaculty === "All Faculties" ||
          course.faculty === selectedFaculty;
        return matchesSearch && matchesFaculty;
      });

  // If onlyShowCourseId was set but filteredCourses is empty (slow load), show placeholder or initial placeholder
  let displayedCourses = filteredCourses;
  if (onlyShowCourseId) {
    if (!displayedCourses || displayedCourses.length === 0) {
      const placeholder = initialCourses.find(
        (c) => String(c.id) === String(onlyShowCourseId),
      );
      if (placeholder) {
        displayedCourses = [placeholder];
      } else {
        displayedCourses = [
          {
            id: String(onlyShowCourseId),
            title: String(onlyShowCourseId),
            description: "",
            faculty: "Professional Studies",
            level: "Beginner",
            duration: "Self-paced",
            rating: 4.5,
            icon: BookOpen,
            color: "from-gray-500 to-gray-600",
            price: 0,
            university: "Anansi University",
            milestones: [],
          } as Course,
        ];
      }
    }
  }

  const handleEnrollClick = async (course: Course) => {
    // Clear milestone detail cache to avoid serving stale data and speed up opening
    try {
      milestoneDetailCache.clear();
    } catch (e) {
      /* ignore */
    }
    if (course.locked) {
      alert("This course is locked. Complete prerequisite courses to unlock.");
      return;
    }

    // If this is the built-in personality test course, open it immediately without fetching

    // If milestones already present, normalize them then open the payment/detail view
    if (Array.isArray(course.milestones) && course.milestones.length) {
      const normalized = course.milestones.map((m: any, i: number) => ({
        id: String(m.id ?? m.milestoneId ?? m._id ?? i),
        topic:
          m.title ||
          m.topic ||
          m.name ||
          m.objective ||
          m.description ||
          String(m.week ?? i),
        ...m,
      }));
      const enriched = { ...course, milestones: normalized } as Course;
      setSelectedCourse(enriched);
      setShowPayment(true);
      // update course list as well
      setCourses((prev) =>
        prev.map((c) => (c.id === enriched.id ? enriched : c)),
      );
      return;
    }

    // Avoid making network requests for placeholder/local-only courses (ids like 'remote-1')
    if (String(course.id).startsWith("remote-")) {
      setSelectedCourse(course);
      setShowPayment(true);
      return;
    }

    // Avoid network requests if offline or API is known unreachable recently
    try {
      if (
        typeof navigator !== "undefined" &&
        (navigator as any).onLine === false
      ) {
        // offline ����� open view without fetching
        setSelectedCourse(course);
        setShowPayment(true);
        return;
      }

      // If the course has no local milestones, try to enrich it using the shared biography-milestones endpoint (same as loadRealCourses)
      if (
        (!Array.isArray(course.milestones) || course.milestones.length === 0) &&
        !String(course.id).startsWith("remote-")
      ) {
        try {
          const enriched = await fetchAndAttachMilestonesForCourse(course);
          if (enriched) {
            // setSelectedCourse and UI are handled by fetchAndAttachMilestonesForCourse
            return;
          }
        } catch (e) {
          console.debug("fetchAndAttachMilestonesForCourse failed", e);
        }
      }

      // Try to fetch milestones for this course from authoritative endpoints (DB)
      const candidates = [
        `api/courses/${encodeURIComponent(String(course.id))}/milestones`,
        `api/milestones?courseId=${encodeURIComponent(String(course.id))}`,
      ];
      let fetched: any = null;
      for (const url of candidates) {
        try {
          console.debug("Trying candidate URL for milestones", url);
          const res = await apiFetch(url);
          console.debug("Candidate response", url, res && res.status);
          if (!res || !res.ok) continue;
          // Some endpoints return an object wrapper; attempt to parse safely
          let json: any = null;
          try {
            json = await res.json();
          } catch (e) {
            // non-json response, ignore
            continue;
          }
          if (json) {
            fetched = json;
            break;
          }
        } catch (e) {
          console.debug("Candidate fetch threw", url, e);
          // try next candidate
        }
      }

      let milestones: Milestone[] = [];
      if (Array.isArray(fetched)) {
        milestones = fetched.map((m: any, i: number) => ({
          id: String(m.id ?? m.milestoneId ?? m._id ?? i),
          topic:
            m.title ||
            m.topic ||
            m.name ||
            m.objective ||
            m.description ||
            String(m.week ?? i),
          ...m,
        }));
      } else if (fetched && Array.isArray(fetched.milestones)) {
        milestones = fetched.milestones.map((m: any, i: number) => ({
          id: String(m.id ?? m.milestoneId ?? m._id ?? i),
          topic:
            m.title ||
            m.topic ||
            m.name ||
            m.objective ||
            m.description ||
            String(m.week ?? i),
          ...m,
        }));
      } else if (fetched && Array.isArray(fetched.milestoneTitles)) {
        milestones = fetched.milestoneTitles.map((t: any, i: number) => ({
          id: `title-${i}`,
          topic: String(t),
        }));
      }

      let finalMilestones = milestones;
      if (!Array.isArray(finalMilestones) || finalMilestones.length === 0) {
        finalMilestones = [];
      }

      const enriched = { ...course, milestones: finalMilestones } as Course;
      setSelectedCourse(enriched);
      setShowPayment(true);

      // Update course list so UI reflects found milestones
      setCourses((prev) =>
        prev.map((c) => (c.id === enriched.id ? enriched : c)),
      );
    } catch (err) {
      console.error("Failed to fetch milestones for course", course.id, err);
      setSelectedCourse(course);
      setShowPayment(true);
    }
  };

  const handlePayment = () => {
    if (selectedCourse?.price && selectedCourse.price > 0) {
      if (!paymentMethod) {
        alert("Please select a payment method");
        return;
      }
    }
    alert(
      `${selectedCourse?.price && selectedCourse.price > 0 ? "Payment successful! " : ""}Enrolled in ${selectedCourse?.title}`,
    );
    setShowPayment(false);
    setSelectedCourse(null);
    setPaymentMethod("");
  };

  if (showPayment && selectedCourse) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <Button
            onClick={() => setShowPayment(false)}
            className="mb-4 bg-blue-600 hover:bg-blue-700"
          >
            ← Back to Courses
          </Button>

          <Card>
            <CardContent className="p-6">
              <h1 className="text-lg font-bold mb-4">{selectedCourse.title}</h1>

              {String(selectedCourse.id) === "personality-test-course" && (
                <>
                  <div className="mb-4 p-4 bg-yellow-50 rounded">
                    <div className="text-sm font-semibold mb-1">
                      Start with your personality
                    </div>
                    <div className="text-sm text-gray-700">
                      Your personality is the first step to building a strong
                      living CV, it helps your Twin present your strengths,
                      style, and values to the world. Complete this short
                      assessment to create a powerful, personalized profile
                      employers and collaborators will notice.
                    </div>
                  </div>

                  <Card className="mb-4">
                    <CardContent className="p-4">
                      <div className="text-sm font-semibold mb-2">
                        Why Personality Matters
                      </div>
                      <div className="text-sm text-gray-700 mb-2">
                        Understanding your personality helps your AI Twin
                        surface your unique strengths, tone, and work style,
                        making your Living CV authentic and memorable to
                        employers and collaborators.
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => {
                            /* no-op: start assessment */
                          }}
                        >
                          Start Assessment
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs">
                          Learn more
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* Milestones */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-3">Milestones:</h3>

                {/* Sort milestones by week -> milestoneId -> fallback to original order */}
                {(() => {
                  const list = Array.isArray(selectedCourse.milestones)
                    ? selectedCourse.milestones
                    : [];
                  const withIndex = list.map((m: any, i: number) => ({ m, i }));
                  const parseNumber = (v: any) => {
                    if (v == null) return NaN;
                    const n = Number(v);
                    if (!isNaN(n)) return n;
                    const s = String(v).replace(/[^0-9\-]+/g, "");
                    const pn = Number(s);
                    return isNaN(pn) ? NaN : pn;
                  };
                  const compare = (a: any, b: any) => {
                    const aWeek = parseNumber(
                      a.m.week ?? a.m.weekNumber ?? a.m.weekNo ?? a.m.weekIndex,
                    );
                    const bWeek = parseNumber(
                      b.m.week ?? b.m.weekNumber ?? b.m.weekNo ?? b.m.weekIndex,
                    );
                    if (!isNaN(aWeek) || !isNaN(bWeek))
                      return (
                        (isNaN(aWeek) ? Number.POSITIVE_INFINITY : aWeek) -
                        (isNaN(bWeek) ? Number.POSITIVE_INFINITY : bWeek)
                      );
                    const aId = parseNumber(
                      a.m.milestoneId ??
                        a.m.id ??
                        a.m.MilestoneId ??
                        a.m.raw?.milestoneId,
                    );
                    const bId = parseNumber(
                      b.m.milestoneId ??
                        b.m.id ??
                        b.m.MilestoneId ??
                        b.m.raw?.milestoneId,
                    );
                    if (!isNaN(aId) || !isNaN(bId))
                      return (
                        (isNaN(aId) ? Number.POSITIVE_INFINITY : aId) -
                        (isNaN(bId) ? Number.POSITIVE_INFINITY : bId)
                      );
                    return a.i - b.i;
                  };

                  const sorted = withIndex.sort(compare).map((x) => x.m);

                  if (!sorted || sorted.length === 0) {
                    return (
                      <div className="text-sm text-gray-600 p-4 bg-yellow-50 rounded">
                        No milestones found for this course. Please ensure the
                        backend API is available and try again.
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {sorted.map((module: any, idx: number) => (
                        <div
                          key={String(module.id ?? module.milestoneId ?? idx)}
                          role="button"
                          onClick={() => openMilestoneDialog(module)}
                          onMouseEnter={() => {
                            try {
                              const id =
                                module.id ??
                                module.milestoneId ??
                                module._id ??
                                null;
                              if (id) {
                                void fetchMilestoneDetail(String(id));
                              }
                            } catch (e) {
                              /* ignore */
                            }
                          }}
                          className="p-2 bg-white border rounded shadow-sm flex items-start gap-3 hover:shadow-md transition-transform cursor-pointer"
                          style={{
                            borderLeftWidth: 4,
                            borderLeftStyle: "solid",
                            borderLeftColor: "rgb(var(--logo-teal) / 0.18)",
                            backgroundImage:
                              "linear-gradient(90deg, rgb(var(--gradient-start) / 0.06), rgb(var(--gradient-end) / 0.03))",
                          }}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium font-['Poppins'] truncate text-gray-900">
                              {module.topic ||
                                module.title ||
                                module.name ||
                                module.objective ||
                                "Untitled milestone"}
                            </div>
                            {module.description || module.objective ? (
                              <div className="text-[11px] text-gray-500 font-['Poppins'] truncate">
                                {module.description || module.objective}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Pricing */}
              <div className="mb-6 p-4 bg-blue-50 rounded">
                <div className="text-center">
                  <div className="text-xl font-bold text-blue-600">
                    {selectedCourse.price > 0
                      ? `$${selectedCourse.price}`
                      : "Free"}
                  </div>
                  <div className="text-xs text-gray-600">
                    {selectedCourse.duration} • {selectedCourse.university}
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              {selectedCourse.price > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Payment Method
                  </label>
                  <Select
                    value={paymentMethod}
                    onValueChange={setPaymentMethod}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">
                        💳 Credit Card
                      </SelectItem>
                      <SelectItem value="debit_card">�� Debit Card</SelectItem>
                      <SelectItem value="paypal">🔵 PayPal</SelectItem>
                      <SelectItem value="mpesa">📱 M-Pesa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button
                onClick={handlePayment}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {selectedCourse.price > 0
                  ? `Pay $${selectedCourse.price}`
                  : "Enroll for free"}
              </Button>
            </CardContent>
          </Card>

          {/* Milestone dialog popup */}
          <Dialog
            open={showMilestoneDialog}
            onOpenChange={(open) => {
              if (!open) {
                setShowMilestoneDialog(false);
                setDialogMilestone(null);
                setDialogResponse("");
              }
            }}
          >
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <span>
                    {dialogMilestone?.topic ?? "Milestone"}
                    {dialogDetailLoading ? " — loading…" : ""}
                  </span>
                </DialogTitle>
                <DialogDescription>
                  <span className="text-xs text-muted-foreground">
                    Objective & Seed Task
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="relative">
                {inlineToastVisible && (
                  <InlineToast message={inlineToastMessage} blink />
                )}
              </div>

              <div className="p-2">
                <div className="mb-3">
                  <div className="text-[13px] font-semibold">Objective</div>
                  <div className="text-sm text-gray-700 font-['Poppins']">
                    {dialogMilestone?.objective ??
                      dialogMilestone?.description ??
                      "No objective provided."}
                  </div>
                </div>
                <div className="mb-3">
                  <div className="text-[13px] font-semibold">Seed task</div>
                  <div className="text-sm text-gray-700 mb-2 font-['Poppins']">
                    {dialogMilestone?.task ??
                      dialogMilestone?.seedTask ??
                      dialogMilestone?.question ??
                      "No seed task provided."}
                  </div>
                  <div className="relative">
                    {dialogMessage &&
                      (() => {
                        const seedText = String(
                          dialogMilestone?.task ??
                            dialogMilestone?.seedTask ??
                            dialogMilestone?.question ??
                            "",
                        ).trim();
                        const dm = String(dialogMessage || "").trim();
                        if (!dm) return null;
                        // Avoid showing duplicate message if it exactly matches the seed task
                        if (seedText && dm === seedText) return null;
                        return (
                          <div className="mb-2 text-[12px] text-muted-foreground">
                            <span className="font-medium text-[10px] sm:text-xs">
                              {dm}
                            </span>
                          </div>
                        );
                      })()}
                    <textarea
                      value={dialogResponse}
                      onChange={(e) => setDialogResponse(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          if (!dialogLoading && dialogResponse.trim())
                            submitDialog();
                        }
                      }}
                      className="w-full p-2 border rounded text-sm"
                      placeholder="Type your response here"
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setShowMilestoneDialog(false);
                      setDialogMilestone(null);
                      setDialogResponse("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => submitDialog()}
                    disabled={dialogLoading || !dialogResponse.trim()}
                  >
                    {dialogLoading ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header (hidden when focusing on a single course) */}
        {!onlyShowCourseId && (
          <div className="mb-6">
            <h1 className="text-xl font-bold mb-2">Courses</h1>
            <p className="text-sm text-gray-600">
              Choose from our curated course catalog
            </p>
          </div>
        )}

        {!onlyShowCourseId && (
          <div className="flex gap-4 mb-6">
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={selectedFaculty} onValueChange={setSelectedFaculty}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {faculties.map((faculty) => (
                  <SelectItem key={faculty} value={faculty}>
                    {faculty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Course Grid */}
        {onlyShowCourseId ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {coursesLoading ? (
              <div className="col-span-1">
                <Card className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-6" />
                    <div className="h-40 bg-gray-100 rounded mb-4" />
                    <div className="h-8 bg-gray-200 rounded w-full" />
                  </CardContent>
                </Card>
              </div>
            ) : (
              <>
                {displayedCourses.map((course) => {
                  const Icon = course.icon;
                  return (
                    <div key={course.id} className="col-span-1 mt-3 lg:mt-4">
                      <Card
                        id={`course-card-${course.id}`}
                        className="hover:shadow-lg"
                      >
                        <CardContent className="p-6">
                          {/* Course Header */}
                          <div className="flex items-start gap-3 mb-4">
                            <div
                              className={`w-12 h-12 rounded-lg bg-gradient-to-br ${course.color} flex items-center justify-center`}
                            >
                              <Icon className="h-6 w-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-sm mb-1">
                                {course.title}
                              </h3>
                              <p className="text-xs text-gray-600 mb-2">
                                {course.description}
                              </p>
                            </div>
                          </div>

                          {/* University */}
                          <div className="flex items-center gap-2 mb-3">
                            <GraduationCap className="h-4 w-4 text-blue-600" />
                            <span className="text-xs text-blue-600 font-medium">
                              {course.university}
                            </span>
                          </div>

                          {/* Course Info */}
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs text-gray-600">
                              {course.duration}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs">{course.rating}</span>
                            </div>
                          </div>

                          {/* Progress (if enrolled) */}
                          {course.progress && (
                            <div className="mb-4">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Progress</span>
                                <span>{course.progress}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full"
                                  style={{ width: `${course.progress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Price */}
                          <div className="text-center mb-4">
                            <div className="text-xl font-bold text-blue-600">
                              {course.price > 0 ? `$${course.price}` : "Free"}
                            </div>
                          </div>

                          {/* Action Button */}
                          <Button
                            onClick={() => {
                              if (course.locked) {
                                alert(
                                  "This course is locked. Complete prerequisite courses to unlock.",
                                );
                                return;
                              }
                              // Fast immediate open for the built-in Personality Test course to improve perceived load time
                              if (
                                String(course.id) ===
                                  "personality-test-course" ||
                                String(course.title).toLowerCase() ===
                                  "personality test"
                              ) {
                                try {
                                  milestoneDetailCache.clear();
                                } catch (e) {
                                  /* ignore */
                                }
                                setSelectedCourse(course);
                                setShowPayment(true);
                              } else {
                                course.progress
                                  ? navigate(
                                      `/train-your-twin-app/courses/${course.id}`,
                                    )
                                  : handleEnrollClick(course);
                              }
                            }}
                            className={`w-full text-xs ${
                              course.locked
                                ? "bg-gray-400 hover:bg-gray-500 cursor-not-allowed"
                                : course.progress
                                  ? "bg-green-600 hover:bg-green-700"
                                  : "bg-blue-600 hover:bg-blue-700"
                            }`}
                            disabled={course.locked}
                          >
                            {course.locked ? (
                              <>
                                <Lock className="h-4 w-4 mr-2" />
                                Locked
                              </>
                            ) : course.progress ? (
                              <>
                                <PlayCircle className="h-4 w-4 mr-2" />
                                Continue
                              </>
                            ) : (
                              <>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Skill
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}

                {/* Right side cards */}
                <div className="lg:col-span-2 space-y-3">
                  <Card className="bg-white/60 dark:bg-slate-900/40 border border-logo-teal/10">
                    <CardContent className="p-3">
                      <div className="text-xs font-semibold mb-1 text-logo-teal">
                        Why Personality Matters
                      </div>
                      <div className="text-xs text-gray-700">
                        Understanding your personality helps your AI Twin
                        surface your unique strengths, tone, and work style,
                        making your Living CV authentic and memorable to
                        employers and collaborators.
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/60 dark:bg-slate-900/40 border border-logo-blue/10">
                    <CardContent className="p-3">
                      <div className="text-xs font-semibold mb-1 text-logo-blue">
                        What You'll Get
                      </div>
                      <ul className="text-xs text-gray-700 list-disc ml-4 space-y-1">
                        <li>
                          Personalized profile that highlights your strengths
                        </li>
                        <li>
                          Tailored prompts to help your Twin respond like you
                        </li>
                        <li>
                          Living CV snippets that update as you teach your Twin
                        </li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/60 dark:bg-slate-900/40 border border-ai-accent/10">
                    <CardContent className="p-3">
                      <div className="text-xs font-semibold mb-1 text-ai-accent">
                        Quick Tips
                      </div>
                      <div className="text-xs text-gray-700">
                        Share short, specific memories and achievements, they
                        help your Twin form richer, job-ready responses faster.
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedCourses.map((course) => {
              const Icon = course.icon;
              return (
                <Card
                  key={course.id}
                  id={`course-card-${course.id}`}
                  className="hover:shadow-lg"
                >
                  <CardContent className="p-6">
                    {/* Course Header */}
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className={`w-12 h-12 rounded-lg bg-gradient-to-br ${course.color} flex items-center justify-center`}
                      >
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm mb-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-600 mb-2">
                          {course.description}
                        </p>
                      </div>
                    </div>

                    {/* University */}
                    <div className="flex items-center gap-2 mb-3">
                      <GraduationCap className="h-4 w-4 text-blue-600" />
                      <span className="text-xs text-blue-600 font-medium">
                        {course.university}
                      </span>
                    </div>

                    {/* Course Info */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs text-gray-600">
                        {course.duration}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs">{course.rating}</span>
                      </div>
                    </div>

                    {/* Progress (if enrolled) */}
                    {course.progress && (
                      <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Progress</span>
                          <span>{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Price */}
                    <div className="text-center mb-4">
                      <div className="text-xl font-bold text-blue-600">
                        {course.price > 0 ? `$${course.price}` : "Free"}
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      onClick={() => {
                        if (course.locked) {
                          alert(
                            "This course is locked. Complete prerequisite courses to unlock.",
                          );
                          return;
                        }
                        // Fast immediate open for the built-in Personality Test course to improve perceived load time
                        if (
                          String(course.id) === "personality-test-course" ||
                          String(course.title).toLowerCase() ===
                            "personality test"
                        ) {
                          try {
                            milestoneDetailCache.clear();
                          } catch (e) {
                            /* ignore */
                          }
                          setSelectedCourse(course);
                          setShowPayment(true);
                        } else {
                          course.progress
                            ? navigate(
                                `/train-your-twin-app/courses/${course.id}`,
                              )
                            : handleEnrollClick(course);
                        }
                      }}
                      className={`w-full text-xs ${
                        course.locked
                          ? "bg-gray-400 hover:bg-gray-500 cursor-not-allowed"
                          : course.progress
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-blue-600 hover:bg-blue-700"
                      }`}
                      disabled={course.locked}
                    >
                      {course.locked ? (
                        <>
                          <Lock className="h-4 w-4 mr-2" />
                          Locked
                        </>
                      ) : course.progress ? (
                        <>
                          <PlayCircle className="h-4 w-4 mr-2" />
                          Continue
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Skill
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!onlyShowCourseId && filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-base font-medium mb-2">No courses found</h3>
            <p className="text-sm text-gray-600">
              Try adjusting your search or filter
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwinCourses;
