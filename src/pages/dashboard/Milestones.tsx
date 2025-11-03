import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useRef } from "react";
import {
  Trophy,
  Users,
  BookOpen,
  MessageSquare,
  Zap,
  Sparkles,
  Award,
  Crown,
  Calendar,
  Target,
  Clock,
  TrendingUp,
  CheckCircle,
  Star,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { apiFetch, apiFetchWithTimeout, apiUrl } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { setLastAnsweredQuestion } from "@/lib/lastAnsweredQuestion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import InlineToast from "@/components/ui/InlineToast";

interface ApiMilestone {
  id: string;
  week: number;
  topic: string; // title/topic
  objective?: string; // previously description
  task?: string; // new field
  phase: "autobiography" | "biography";
  completed: boolean;
  completedAt?: string;
  progress?: number;
}

const PersonalityCourseBlock = ({
  milestones,
  showApiMilestones,
  setLastApiResponse,
  setLastFollowUp,
}: any) => {
  const [lessons, setLessons] = useState<any[]>([]);
  const [dialogMilestone, setDialogMilestone] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogResponse, setDialogResponse] = useState("");
  const [dialogLoading, setDialogLoading] = useState(false);
  const [inlineToastVisible, setInlineToastVisible] = useState(false);

  useEffect(() => {
    // Populate lessons from API-driven milestones. Remove any hard-coded seed data.
    try {
      if (Array.isArray(milestones) && milestones.length > 0) {
        // Map API milestones to the lesson shape used by this UI. Take first 5 relevant items.
        const mapped = milestones.slice(0, 5).map((m: any) => {
          const rawTitle = String(m.topic || m.title || m.name || "").trim();
          let displayTitle = rawTitle || String(m.id) || "Untitled milestone";
          let displayObjective =
            m.objective ?? m.description ?? m.objectiveText ?? "";
          // If this milestone appears to be the 'Share with your twin' placeholder, tie it to the Personality Test
          if (/share( with)? your( )?twin?/i.test(rawTitle)) {
            displayTitle = "Personality Test";
            displayObjective =
              "Take this short assessment to teach your Twin about your personality and preferences.";
          }
          return {
            id: String(m.id),
            title: displayTitle,
            duration: m.progress ? `${m.progress} min` : undefined,
            objective: displayObjective,
            // Prefer AI-generated question (aiTask) for display in the Seed task area when available
            task: m.aiTask ?? m.task ?? "",
            completed: Boolean(m.completed),
          };
        });
        if (mapped.length) {
          // Remove the standalone Personality Test seed card while keeping the Start Course button intact
          const filtered = mapped.filter((m: any) => {
            try {
              const t = String(m.title || "")
                .trim()
                .toLowerCase();
              const o = String(m.objective || "")
                .trim()
                .toLowerCase();
              if (
                t === "personality test" &&
                (o.includes("take this short assessment") ||
                  o.includes("teach your twin") ||
                  o.includes("teach your twin about"))
              ) {
                return false;
              }
            } catch (e) {}
            return true;
          });
          if (filtered.length) setLessons(filtered);
        }
      }
      // Do not clear lessons while fetching — keep previous UI to avoid blink
    } catch (e) {
      console.debug("populate lessons from API failed", e);
      // keep existing lessons
    }
  }, [showApiMilestones, milestones]);

  const [showCourseDetails, setShowCourseDetails] = useState(false);
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<
    any | null
  >(null);

  const fetchLatestFollowUpForMilestone = async (milestoneId: string) => {
    const tryPaths = [
      "api/biography-milestones/task-answers",
      "biography-milestones/task-answers",
      "api/task-answers",
      "task-answers",
      "api/biography-milestones",
      "biography-milestones",
    ];

    for (const p of tryPaths) {
      try {
        const res = await apiFetch(p);
        if (!res || !res.ok) continue;
        let json: any = null;
        try {
          json = await res.json().catch(() => null);
        } catch {
          json = null;
        }
        if (!json) continue;

        let arr: any[] = [];
        if (Array.isArray(json)) arr = json;
        else if (Array.isArray(json?.taskAnswers)) arr = json.taskAnswers;
        else if (Array.isArray(json?.items)) arr = json.items;
        else if (Array.isArray(json?.data)) arr = json.data;

        if (!arr.length) continue;

        const filtered = arr.filter((it: any) => {
          const ans = String(it?.answer ?? it?.Answer ?? "").trim();
          if (ans.length > 0) return false;
          const text = String(
            it?.aiTask ?? it?.task ?? it?.prompt ?? it?.question ?? "",
          ).trim();
          if (!text) return false;

          // require linked to this milestone id
          const keys = [
            "biographyMilestoneId",
            "milestoneId",
            "id",
            "taskAnswerId",
          ];
          let linked = false;
          for (const k of keys) {
            try {
              const v = it?.[k];
              if (v == null) continue;
              if (String(v) === String(milestoneId)) {
                linked = true;
                break;
              }
              if (
                typeof v === "object" &&
                String(v?.id) === String(milestoneId)
              ) {
                linked = true;
                break;
              }
            } catch (e) {}
          }
          return linked;
        });

        if (!filtered.length) continue;

        filtered.sort((a: any, b: any) => {
          const ta =
            new Date(
              a?.createdAt ?? a?.created ?? a?.timestamp ?? 0,
            ).getTime() || 0;
          const tb =
            new Date(
              b?.createdAt ?? b?.created ?? b?.timestamp ?? 0,
            ).getTime() || 0;
          return tb - ta;
        });

        const chosen = filtered[0] || null;
        if (chosen)
          return {
            id: chosen?.id ?? chosen?.taskAnswerId ?? null,
            biographyMilestoneId: chosen?.biographyMilestoneId ?? null,
            aiTask:
              chosen?.aiTask ??
              chosen?.task ??
              chosen?.prompt ??
              chosen?.question ??
              null,
            raw: chosen,
          };
      } catch (err) {
        console.debug("fetchLatestFollowUpForMilestone failed for", p, err);
        continue;
      }
    }
    return null;
  };

  // Local cache for milestone details and follow-ups to speed up subsequent opens
  const milestoneFastCacheRef = useRef<Map<string, any>>(new Map());

  const openMilestoneDialog = (milestone: any) => {
    setDialogMilestone({ ...milestone });
    setDialogResponse("");
    setDialogOpen(true);

    const id = String(
      milestone.id ?? milestone.milestoneId ?? milestone._id ?? "",
    );
    if (!id) return;

    const cache = milestoneFastCacheRef.current;

    // Quick local resolution: lessons -> selectedCourseDetails.milestones -> cache
    try {
      // 1) from lessons state
      const fromLesson = (lessons || []).find(
        (l: any) => String(l.id) === String(id),
      );
      if (fromLesson) {
        setDialogMilestone((prev: any) => ({
          ...(prev || {}),
          objective: prev?.objective || fromLesson.objective,
          task: prev?.task || fromLesson.task,
        }));
        // apply to lessons (no-op) and still continue to ensure cache refresh
      }

      // 2) from selectedCourseDetails if present
      if (
        !fromLesson &&
        selectedCourseDetails &&
        Array.isArray(selectedCourseDetails.milestones)
      ) {
        const fromCourse = selectedCourseDetails.milestones.find(
          (m: any) => String(m.id) === String(id),
        );
        if (fromCourse) {
          setDialogMilestone((prev: any) => ({
            ...(prev || {}),
            objective:
              prev?.objective || fromCourse.objective || fromCourse.description,
            task: prev?.task || fromCourse.task,
          }));
        }
      }

      // 3) from fast cache
      const cached = cache.get(id);
      if (cached) {
        setDialogMilestone((prev: any) => ({
          ...(prev || {}),
          ...(cached || {}),
        }));
        setLessons((prev: any) =>
          prev.map((m: any) =>
            String(m.id) === String(id)
              ? {
                  ...m,
                  objective: m.objective || cached.objective,
                  task: m.task || cached.task,
                }
              : m,
          ),
        );
        // still continue to do network refresh
      }
    } catch (e) {
      // ignore local errors
    }

    (async () => {
      try {
        // Run follow-up and detail fetches in parallel for minimal latency
        const followP = fetchLatestFollowUpForMilestone(id).catch((e) => {
          console.debug("follow fetch failed", e);
          return null;
        });

        const detailP = (async () => {
          try {
            const tryPaths = [
              `api/biography-milestones/milestones/${encodeURIComponent(id)}`,
              `api/biography-milestones/${encodeURIComponent(id)}`,
              `api/milestones/${encodeURIComponent(id)}`,
              `milestones/${encodeURIComponent(id)}`,
            ];

            for (const p of tryPaths) {
              try {
                const res = await apiFetch(p);
                if (!res || !res.ok) continue;
                let json: any = null;
                try {
                  json = await res.json().catch(() => null);
                } catch {
                  json = null;
                }
                if (!json) continue;

                const candidate = Array.isArray(json)
                  ? json[0] || null
                  : (json.data ?? json.result ?? json.value ?? json);
                const obj = Array.isArray(candidate) ? candidate[0] : candidate;
                if (!obj) continue;

                const objective =
                  obj.objective ??
                  obj.description ??
                  obj.objectiveText ??
                  obj.goal ??
                  null;
                const task =
                  obj.task ??
                  obj.seedTask ??
                  obj.question ??
                  obj.aiTask ??
                  null;
                const description = obj.description ?? null;

                if (objective || task) {
                  return { objective, task, description };
                }
              } catch (e) {
                // next candidate
              }
            }
            return null;
          } catch (e) {
            return null;
          }
        })().catch(() => null);

        const [follow, detail] = await Promise.all([followP, detailP]);

        // Merge results (follow-up preferred for task, detail preferred for objective)
        const updates: any = {};
        if (follow && follow.aiTask) updates.task = follow.aiTask;
        if (detail) {
          if (detail.objective) updates.objective = detail.objective;
          if (detail.task) updates.task = updates.task || detail.task;
          if (detail.description) updates.description = detail.description;
        }

        if (Object.keys(updates).length) {
          setDialogMilestone((prev: any) => ({ ...(prev || {}), ...updates }));
          setLessons((prev: any) =>
            prev.map((m: any) =>
              String(m.id) === String(id)
                ? {
                    ...m,
                    objective: m.objective || updates.objective,
                    task: m.task || updates.task,
                  }
                : m,
            ),
          );
          try {
            cache.set(id, { ...(cache.get(id) || {}), ...updates });
          } catch (e) {
            /* ignore */
          }
        }
      } catch (e) {
        console.debug("openMilestoneDialog parallel fetch failed", e);
      }
    })();
  };

  useEffect(() => {
    let mounted = true;
    const cache = milestoneFastCacheRef.current;
    const ids = (lessons || []).map((l: any) => String(l.id)).filter(Boolean);
    if (!ids.length)
      return () => {
        mounted = false;
      };
    const toFetch = ids.filter((id) => !cache.has(id));
    if (!toFetch.length)
      return () => {
        mounted = false;
      };

    // If offline, skip prefetch
    if (
      typeof navigator !== "undefined" &&
      (navigator as any).onLine === false
    ) {
      return () => {
        mounted = false;
      };
    }

    // Small delay to avoid competing with immediate UI work (renders, user interactions)
    const start = Date.now();
    const startDelayMs = 300;

    const startPrefetch = async () => {
      // postpone a bit to ensure instant UI updates are not delayed
      await new Promise((r) => setTimeout(r, startDelayMs));

      const concurrency = 2; // keep very small to avoid blocking the main thread/network
      let idx = 0;
      const workers: Promise<void>[] = [];

      const runNext = async () => {
        while (true) {
          const i = idx++;
          if (i >= toFetch.length) return;
          const id = toFetch[i];
          try {
            const [follow, detail] = await Promise.all([
              fetchLatestFollowUpForMilestone(id).catch(() => null),
              (async () => {
                try {
                  const tryPaths = [
                    `api/biography-milestones/milestones/${encodeURIComponent(id)}`,
                    `api/biography-milestones/${encodeURIComponent(id)}`,
                    `api/milestones/${encodeURIComponent(id)}`,
                    `milestones/${encodeURIComponent(id)}`,
                  ];
                  for (const p of tryPaths) {
                    try {
                      const res = await apiFetch(p);
                      if (!res || !res.ok) continue;
                      let json: any = null;
                      try {
                        json = await res.json().catch(() => null);
                      } catch {
                        json = null;
                      }
                      if (!json) continue;
                      const candidate = Array.isArray(json)
                        ? json[0] || null
                        : (json.data ?? json.result ?? json.value ?? json);
                      const obj = Array.isArray(candidate)
                        ? candidate[0]
                        : candidate;
                      if (!obj) continue;
                      const objective =
                        obj.objective ??
                        obj.description ??
                        obj.objectiveText ??
                        obj.goal ??
                        null;
                      const task =
                        obj.task ??
                        obj.seedTask ??
                        obj.question ??
                        obj.aiTask ??
                        null;
                      const description = obj.description ?? null;
                      if (objective || task)
                        return { objective, task, description };
                    } catch (e) {
                      /* ignore candidate error */
                    }
                  }
                } catch (e) {
                  /* ignore */
                }
                return null;
              })(),
            ]);

            const updates: any = {};
            if (follow && follow.aiTask) updates.task = follow.aiTask;
            if (detail) {
              if (detail.objective) updates.objective = detail.objective;
              if (detail.task) updates.task = updates.task || detail.task;
              if (detail.description) updates.description = detail.description;
            }

            if (Object.keys(updates).length) {
              if (!mounted) return;
              try {
                cache.set(id, { ...(cache.get(id) || {}), ...updates });
              } catch (e) {
                /* ignore */
              }
              setLessons((prev: any) =>
                prev.map((m: any) =>
                  String(m.id) === String(id)
                    ? {
                        ...m,
                        objective: m.objective || updates.objective,
                        task: m.task || updates.task,
                      }
                    : m,
                ),
              );
            }
          } catch (e) {
            console.debug("prefetch failed for milestone", id, e);
          }
          // gentle throttle between items
          await new Promise((r) => setTimeout(r, 80));
        }
      };

      for (let i = 0; i < Math.min(concurrency, toFetch.length); i++)
        workers.push(runNext());
      await Promise.allSettled(workers);
    };

    startPrefetch().catch(() => {});

    return () => {
      mounted = false;
    };
  }, [lessons]);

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
      setLessons((prev) =>
        prev.map((m) =>
          String(m.id) === String(dialogMilestone.id)
            ? { ...m, completed: true }
            : m,
        ),
      );

      // Fire network request in background; don't block UI
      // Fire network request in background; mirror MyTwin flow
      (async () => {
        setDialogLoading(true);
        const answeredFollowUp = dialogMilestone
          ? { ...dialogMilestone }
          : null;
        let pathUsed = "api/biography-milestones/generate-follow-up-task";
        try {
          let res = await apiFetch(pathUsed, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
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

          // If 400 mentioning createTaskAnswerDto, retry wrapped
          const needWrapper =
            !res.ok &&
            res.status === 400 &&
            text &&
            String(text).toLowerCase().includes("createtaskanswerdto");
          if (needWrapper) {
            pathUsed =
              "api/biography-milestones/generate-follow-up-task (wrapped)";
            try {
              res = await apiFetch(
                "api/biography-milestones/generate-follow-up-task",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({ createTaskAnswerDto: payload }),
                },
              );
              text = "";
              try {
                text = await res.text();
              } catch (e) {
                text = "";
              }
              try {
                data = text ? JSON.parse(text) : null;
              } catch {
                data = text;
              }
            } catch (e) {
              console.debug("wrapped retry failed", e);
            }
          }

          // capture raw response
          try {
            setLastApiResponse(data ?? text ?? { status: res?.status });
          } catch (e) {}

          if (!res.ok) {
            const msg =
              (data && (data.message || data.error)) ||
              text ||
              `HTTP ${res?.status}`;
            console.warn("Dialog submit failed", pathUsed, msg);
            // restore optimistic UI
            try {
              setDialogResponse(dialogResponse);
            } catch (e) {}
            try {
              setDialogMilestone(answeredFollowUp);
            } catch (e) {}
            try {
              setLessons((prev) =>
                prev.map((m) =>
                  String(m.id) === String(dialogMilestone.id)
                    ? { ...m, completed: false }
                    : m,
                ),
              );
            } catch (e) {}
            return;
          }

          // parse response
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
                  payload.biographyMilestoneId,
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
          const isUnclear =
            !normalized ||
            !aiText;

          if (isUnclear) {
            try {
              setInlineToastVisible(true);
              setTimeout(() => setInlineToastVisible(false), 2000);
            } catch (e) {
              console.debug("inline toast failed", e);
            }
            // Do NOT overwrite the current seed task when AI generation is unclear — keep the existing task as-is
            return;
          }

          if (normalized) {
            setLastFollowUp(normalized);
          }

          try {
            setLastAnsweredQuestion(
              dialogMilestone?.task ?? dialogMilestone?.question ?? null,
            );
          } catch (e) {}

          const newTaskText =
            aiQuestion ??
            answeredFollowUp?.task ??
            dialogMilestone?.task ??
            dialogMilestone?.question ??
            dialogResponse;
          // Replace seed task with AI follow-up and keep dialog open
          setDialogMilestone((prev) =>
            prev
              ? {
                  ...prev,
                  task: newTaskText,
                  aiTask: newTaskText,
                  completed: false,
                }
              : prev,
          );
          setLessons((prev) =>
            prev.map((m) =>
              String(m.id) === String(dialogMilestone.id)
                ? {
                    ...m,
                    task: newTaskText,
                    aiTask: newTaskText,
                    completed: false,
                  }
                : m,
            ),
          );
        } catch (err) {
          console.error("Dialog background submit failed", err);
          try {
            setDialogMilestone(answeredFollowUp);
          } catch (e) {}
        } finally {
          setDialogLoading(false);
        }
      })();

      // Return immediately to make submit feel instant
      return;
    } catch (err) {
      console.error("Submit milestone response failed", err);
      alert("Network error while submitting response");
    } finally {
      setDialogLoading(false);
    }
  };

  return (
    <div className="w-full mt-1 -mt-2">
      <div className="flex justify-center -mt-2">
        <div className="w-full max-w-5xl flex flex-col items-center">
          <div className="w-full flex flex-col items-center justify-center mb-4">
            <p className="text-xs text-gray-600 mb-2 max-w-xl text-center leading-6">
              Take this short assessment to teach your Twin about your
              personality and preferences — it helps your Twin reflect your
              tone, values, and work style.
            </p>
            <Button
              size="sm"
              className="bg-blue-600 text-white text-xs px-3 py-1 rounded-md"
              onClick={async () => {
                // Try to fetch an authoritative "Personality Test" course from the backend. If unavailable,
                // fall back to the locally assembled course built from lessons so UI remains functional.
                const LOCAL_FALLBACK = {
                  id: "personality-test-course",
                  title: "Personality Test",
                  university: "Anansi University",
                  duration: "Self-paced",
                  price: 0,
                  // Do not include fallback/hardcoded milestones here to avoid showing seeded content.
                  milestones: [],
                };

                try {
                  const COURSE_ID_LOCAL = 44;
                  const tryPaths = [
                    `api/courses/${COURSE_ID_LOCAL}`,
                    `courses/${COURSE_ID_LOCAL}`,
                    `api/courses`,
                    `courses`,
                  ];

                  let found: any = null;
                  for (const p of tryPaths) {
                    try {
                      const res = await apiFetch(p);
                      if (!res || !res.ok) continue;
                      const data = await res.json().catch(() => null);
                      if (!data) continue;

                      if (Array.isArray(data)) {
                        // Find by numeric id, courseId, or title match
                        found = data.find(
                          (c: any) =>
                            Number(c.id) === COURSE_ID_LOCAL ||
                            Number(c.courseId) === COURSE_ID_LOCAL ||
                            /personality test/i.test(
                              String(c.title || c.name || ""),
                            ),
                        );
                        if (found) break;
                      } else if (
                        data &&
                        (Number(data.id) === COURSE_ID_LOCAL ||
                          Number(data.courseId) === COURSE_ID_LOCAL ||
                          /personality test/i.test(
                            String(data.title || data.name || ""),
                          ))
                      ) {
                        found = data;
                        break;
                      }
                    } catch (e) {
                      // continue to next path
                    }
                  }

                  if (found) {
                    const course = {
                      id: String(
                        found.id ?? found.courseId ?? "personality-test-course",
                      ),
                      title: found.title ?? found.name ?? "Personality Test",
                      university:
                        found.university ??
                        found.educationProvider ??
                        "Anansi University",
                      duration: found.duration ?? "Self-paced",
                      price: found.price ?? found.cost ?? 0,
                      milestones: Array.isArray(found.milestones)
                        ? found.milestones.map((m: any, i: number) => ({
                            id: String(
                              m.id ?? m.milestoneId ?? m._id ?? `m-${i}`,
                            ),
                            topic:
                              m.title ||
                              m.topic ||
                              m.name ||
                              m.objective ||
                              m.description ||
                              String(m),
                            ...m,
                          }))
                        : Array.isArray(found.milestoneTitles)
                          ? found.milestoneTitles.map((t: any, i: number) => ({
                              id: `title-${i}`,
                              topic: String(t),
                            }))
                          : lessons.map((l: any) => ({
                              id: l.id,
                              topic: l.title,
                              objective: l.objective,
                              task: l.task,
                            })),
                    };
                    setSelectedCourseDetails(course);
                    setShowCourseDetails(true);
                    return;
                  }
                } catch (err) {
                  console.debug(
                    "Failed to fetch personality course from API",
                    err,
                  );
                }

                // Fallback: use locally assembled course from current lessons but filter generic titles
                const isGeneric = (t: any) => {
                  try {
                    if (!t) return false;
                    const s = String(t).trim();
                    if (/^milestone\s*\d+\b[:\-\s]/i.test(s)) return true;
                    if (/^milestone\s*\d+$/i.test(s)) return true;
                    return false;
                  } catch (e) {
                    return false;
                  }
                };
                const localMilestones = Array.isArray(lessons)
                  ? lessons
                      .map((l: any, i: number) => ({
                        id: String(l.id ?? `local-${i}`),
                        topic: l.title,
                        objective: l.objective,
                        task: l.task,
                      }))
                      .filter((m: any) => !isGeneric(m.topic))
                  : [];
                const fallback = {
                  ...LOCAL_FALLBACK,
                  milestones: localMilestones,
                };
                setSelectedCourseDetails(fallback);
                setShowCourseDetails(true);
              }}
            >
              Start Course
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 justify-items-start">
            {lessons.map((lesson) => (
              <div key={lesson.id} className="w-full flex justify-center">
                <Card className="w-full max-w-xs h-20 text-center rounded-md shadow-sm overflow-hidden bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 border border-logo-teal/10">
                  <CardContent className="p-1 flex flex-col justify-between h-full">
                    <div className="text-[10px] font-normal leading-tight break-words whitespace-normal text-gray-900">
                      {lesson.title}
                    </div>
                    {lesson.objective ? (
                      <div className="text-[10px] text-gray-600 mt-1 line-clamp-2">
                        {lesson.objective}
                      </div>
                    ) : null}
                    <div className="mt-2 flex justify-center">
                      <Button
                        size="sm"
                        className="text-[10px] px-2 py-0.5 bg-electric-teal text-white hover:bg-electric-teal/90 rounded-sm"
                        onClick={() => openMilestoneDialog(lesson)}
                      >
                        {lesson.completed ? "View" : "Start"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {showCourseDetails && selectedCourseDetails && (
            <div className="w-full max-w-2xl mx-auto -mt-3">
              <Card className="relative">
                <CardContent className="p-3">
                  <button
                    aria-label="Close"
                    type="button"
                    onClick={() => {
                      setShowCourseDetails(false);
                      setSelectedCourseDetails(null);
                    }}
                    className="absolute -top-3 right-3 inline-flex items-center justify-center w-8 h-8 text-sm rounded-full hover:bg-gray-100 font-normal"
                  >
                    ×
                  </button>

                  <div className="mb-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {selectedCourseDetails.milestones.map((m: any) => (
                        <div
                          key={m.id}
                          className="p-1 rounded cursor-pointer text-[11px] bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 border border-logo-teal/10"
                          onClick={() =>
                            openMilestoneDialog({
                              id: m.id,
                              title: m.topic,
                              objective:
                                m.objective ?? m.description ?? m.objectiveText,
                              task: m.task,
                            })
                          }
                        >
                          <div className="text-[11px] font-normal break-words whitespace-normal">
                            {m.topic}
                          </div>
                          {m.objective ? (
                            <div className="text-[10px] text-gray-600">
                              {m.objective}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Milestone detail dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setDialogOpen(false);
              setDialogMilestone(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <span className="font-normal">
                  {dialogMilestone?.title ?? "Milestone"}
                </span>
              </DialogTitle>
              <DialogDescription>
                <span className="text-xs text-muted-foreground">
                  Objective & Seed Task
                </span>
              </DialogDescription>
            </DialogHeader>

            <div className="p-2">
              <div className="mb-3">
                <div className="text-[13px] font-semibold">Objective</div>
                <div className="text-sm text-gray-700">
                  {dialogMilestone?.objective ??
                    dialogMilestone?.description ??
                    dialogMilestone?.objectiveText ??
                    "No objective provided."}
                </div>
              </div>
              <div className="mb-3">
                <div className="text-[13px] font-semibold">Seed task</div>
                <div className="text-sm text-gray-700 mb-2">
                  {dialogMilestone?.aiTask ??
                    dialogMilestone?.task ??
                    "No seed task provided."}
                </div>
                <div className="relative">
                  {inlineToastVisible && (
                    <InlineToast
                      message="Kindly give a clearer response"
                      blink
                    />
                  )}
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
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setDialogOpen(false);
                    setDialogMilestone(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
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
};

const Milestones = () => {
  const [milestones, setMilestones] = useState<ApiMilestone[]>([]);
  const [loading, setLoading] = useState(false);
  const [showApiMilestones, setShowApiMilestones] = useState(false);
  const [selectedMilestone, setSelectedMilestone] =
    useState<ApiMilestone | null>(null);
  const [responseText, setResponseText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const location = useLocation();
  const targetMilestoneIdRef = useRef<string | null>(null);

  const [lastFollowUp, setLastFollowUp] = useState<any | null>(null);
  const [lastApiResponse, setLastApiResponse] = useState<any | null>(null);
  // debug UI removed: no debugVisible/debugContent/fetchStatus state

  // IntroCards component: three presentable cards with CTA
  const IntroCards = () => {
    const navigate = useNavigate();

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 font-sans">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-electric-teal/10 p-2">
                <Users className="h-5 w-5 text-electric-teal" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold mb-1">
                  Why you need your own AI
                </h3>
                <p className="text-xs text-gray-700 leading-7">
                  Capture your preferences and automate routine decisions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 font-sans">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-ai-accent/10 p-2">
                <Sparkles className="h-5 w-5 text-ai-accent" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold mb-1">
                  Anansi AI provides the solution
                </h3>
                <p className="text-xs text-gray-700 leading-7">
                  Tailored AI agents that learn from you and boost productivity.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 flex flex-col justify-between font-sans">
            <div>
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-neural-blue/10 p-2">
                  <Target className="h-5 w-5 text-neural-blue" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold mb-1">
                    Start your personality test
                  </h3>
                  <p className="text-xs text-gray-700 leading-7">
                    Five quick steps to teach your AI who you are — fast and
                    private.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // If navigated with state (via react-router), use location state to pre-select a milestone
  let navStateMilestoneId: string | null = null;
  try {
    // Try to safely read history state if available (react-router exposes via window.history.state)
    const hist = (window as any).history?.state ?? null;
    if (hist && hist.idx !== undefined && hist.state) {
      // react-router stores push state under 'state'
      const s = hist.state as any;
      navStateMilestoneId = s?.milestoneId ?? s?.milestone?.id ?? null;
    }
  } catch (e) {
    // ignore
  }

  const adjustTextareaHeight = (el?: HTMLTextAreaElement | null) => {
    const ta = el || textareaRef.current;
    if (!ta) return;
    ta.style.overflowY = "hidden";
    ta.style.height = "auto";
    // set exact height to content height so it grows per line/sentence
    ta.style.height = `${Math.max(44, ta.scrollHeight + 2)}px`;
  };

  const currentWeek = 1;
  const totalWeeks = 9;

  console.log("Milestones component mounted/rendered");

  const twinData = {
    name: "Alex Learning Twin",
    accuracy: 78,
    totalInteractions: 342,
    weeklyProgress: 85,
    currentStreak: 12,
    completedTasks: 47,
    totalTasks: 65,
    timeSpent: "4.5 hrs",
    focusArea: "Critical Thinking",
    learningStyle: "Visual & Interactive",
    strengths: [
      "Problem Solving",
      "Creative Expression",
      "Digital Collaboration",
    ],
    nextGoal: "Master independent decision-making patterns",
  };

  const COURSE_ID = 44; // Personality Test course id
  const milestonesRef = useRef<ApiMilestone[]>([]);
  // background=true means run silently and do not toggle loading state or clear UI
  const loadAllMilestones = async (background = true) => {
    if (!background) setLoading(true);

    if (
      typeof navigator !== "undefined" &&
      (navigator as any).onLine === false
    ) {
      if (!background) setLoading(false);
      console.debug("Offline: cannot fetch milestones");
      // keep existing milestones displayed when offline to avoid UI blinking
      setShowApiMilestones(false);
      return;
    }

    // Try course-specific endpoints first to ensure we only load Personality Test (course 44)
    const coursePaths = [
      `api/biography-milestones?biographyCourseId=${COURSE_ID}`,
      `biography-milestones?biographyCourseId=${COURSE_ID}`,
      `api/biography-milestones?courseId=${COURSE_ID}`,
      `biography-milestones?courseId=${COURSE_ID}`,
      `api/biography-milestones/course/${COURSE_ID}/milestones`,
      `biography-milestones/course/${COURSE_ID}/milestones`,
      `api/biography-milestones/biography-course/${COURSE_ID}/milestones`,
      `biography-milestones/biography-course/${COURSE_ID}/milestones`,
    ];

    const fallbackPaths = [
      "api/biography-milestones/milestones",
      "biography-milestones/milestones",
      "api/biography-milestones",
      "biography-milestones",
    ];

    let success = false;
    let lastDebug: any = null;

    const allPaths = [...coursePaths, ...fallbackPaths];

    for (const p of allPaths) {
      try {
        console.debug("loadAllMilestones trying", p);
        let res: Response | null = null;
        try {
          res = await apiFetch(p, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });
        } catch (e) {
          res = null;
          console.debug("apiFetch threw for", p, e);
        }

        let used = "apiFetch";
        let text = "";
        let data: any = null;

        if (!res) {
          try {
            const rel = "/" + p.replace(/^\/+/, "");
            const r2 = await fetch(rel, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              credentials: "same-origin",
            });
            res = r2 as any;
            used = "fetch-rel";
          } catch (e) {
            console.debug("fetch-rel failed for", p, e);
          }
        }

        if (res) {
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
        }

        if (!res || res.status === 599 || !data) {
          try {
            const full = apiUrl(p);
            const r3 = await fetch(full, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
            });
            res = r3 as any;
            used = "fetch-full";
            try {
              text = await res.text();
            } catch (e) {
              text = "";
            }
            try {
              data = text ? JSON.parse(text) : null;
            } catch {
              data = text;
            }
          } catch (e) {
            console.debug("fetch-full failed for", p, e);
          }
        }

        lastDebug = {
          path: p,
          used,
          status: res ? res.status : "no-response",
          text: String(text).slice(0, 200),
        };
        try {
          setLastApiResponse(
            data ?? text ?? (res ? { status: res.status } : null),
          );
        } catch (e) {}

        if (!res || !res.ok) {
          console.debug("loadAllMilestones non-ok", p, res && res.status, data);
          continue;
        }

        let arr: any[] = [];
        if (Array.isArray(data)) arr = data;
        else if (Array.isArray(data?.items)) arr = data.items;
        else if (Array.isArray(data?.data)) arr = data.data;
        else if (Array.isArray(data?.taskAnswers)) arr = data.taskAnswers;
        else if (Array.isArray(data?.milestones)) arr = data.milestones;

        if (!arr || arr.length === 0) {
          console.debug("loadAllMilestones found no array in", p, data);
          continue;
        }

        // If we used a course-specific path, filter strictly by course id when possible
        const courseFiltered = arr.filter((it: any) => {
          try {
            if (it == null) return false;
            if (
              it?.biographyCourseId &&
              Number(it.biographyCourseId) === COURSE_ID
            )
              return true;
            if (it?.courseId && Number(it.courseId) === COURSE_ID) return true;
            if (it?.milestoneSetId && Number(it.milestoneSetId) === COURSE_ID)
              return true;
            if (
              it?.course &&
              (Number(it.course?.id) === COURSE_ID ||
                Number(it.course?.courseId) === COURSE_ID)
            )
              return true;
            return true; // if no course info present, allow and rely on path selection
          } catch (e) {
            return false;
          }
        });

        // Remove generic seeded titles like "Milestone 1: ..." which shouldn't come from DB
        const isGenericMilestoneTitle = (t: any) => {
          if (!t) return false;
          try {
            const s = String(t).trim();
            // matches 'Milestone 1: ...' or 'Milestone 2' at start
            if (/^milestone\s*\d+\b[:\-\s]/i.test(s)) return true;
            // also catch titles that are exactly 'Milestone 1' etc
            if (/^milestone\s*\d+$/i.test(s)) return true;
            return false;
          } catch (e) {
            return false;
          }
        };

        const finalArr = (courseFiltered.length ? courseFiltered : arr).filter(
          (it: any) => {
            const title = it?.title ?? it?.topic ?? it?.name ?? "";
            return !isGenericMilestoneTitle(title);
          },
        );

        const mapped: ApiMilestone[] = finalArr.map((item: any, i: number) => ({
          id: String(item?.id ?? item?.milestoneId ?? i),
          week: Number(item?.week ?? item?.weekNumber ?? i + 1) || i + 1,
          topic: item?.title ?? item?.topic ?? item?.name ?? String(i + 1),
          objective: item?.objective ?? item?.description ?? "",
          task: item?.task ?? item?.tasks ?? item?.taskDescription ?? "",
          phase:
            (item?.phase as "autobiography" | "biography") ?? "autobiography",
          completed: Boolean(item?.completed ?? false),
          completedAt: item?.completedAt,
          progress: Number(item?.progress ?? 0),
        }));

        mapped.sort((a, b) => (a.week || 0) - (b.week || 0));

        // Only update UI state if mapped data changed to avoid flicker
        try {
          const mappedJson = JSON.stringify(mapped);
          const currentJson = JSON.stringify(milestonesRef.current || []);
          if (mappedJson !== currentJson) {
            setMilestones(mapped);
            milestonesRef.current = mapped;
            setShowApiMilestones(true);
            setSelectedMilestone((prev) => prev ?? mapped[0]);
          } else {
            // no change, keep existing UI silently
            console.debug(
              "loadAllMilestones: no changes detected, skipping setMilestones",
            );
          }
        } catch (e) {
          // fallback to setting state if comparison fails
          setMilestones(mapped);
          milestonesRef.current = mapped;
          setShowApiMilestones(true);
          setSelectedMilestone((prev) => prev ?? mapped[0]);
        }

        success = true;
        break;
      } catch (err) {
        console.debug("loadAllMilestones attempt failed for", p, err);
        continue;
      }
    }

    if (!success) {
      console.debug(
        "loadAllMilestones: no milestones found from tried endpoints",
      );
      // keep existing milestones to avoid flicker; indicate no API-driven milestones
      setShowApiMilestones(false);
    }

    if (!background) setLoading(false);
  };

  useEffect(() => {
    setShowApiMilestones(false);
    // capture navigation state if provided
    try {
      const s: any = (location && (location as any).state) || null;
      if (s && (s.milestoneId || s.milestone)) {
        targetMilestoneIdRef.current =
          s.milestoneId ??
          (s.milestone && (s.milestone.id ?? s.milestone.milestoneId));
      }
    } catch (e) {
      // ignore
    }
  }, [location]);

  // On mount, load milestones from server so UI is DB-driven
  useEffect(() => {
    (async () => {
      try {
        // run initial fetch in background so UI is not blocked or flickering
        loadAllMilestones(true).catch((e) => {
          console.debug("background loadAllMilestones failed on mount", e);
        });
      } catch (e) {
        console.debug("loadAllMilestones failed on mount", e);
      }
    })();
  }, []);

  // keep ref up to date so comparisons are accurate
  useEffect(() => {
    milestonesRef.current = milestones;
  }, [milestones]);

  // Recalculate textarea height whenever width mode or content changes
  useEffect(() => {
    // slight delay to allow layout to update when width changes
    const t = setTimeout(() => adjustTextareaHeight(), 50);
    return () => clearTimeout(t);
  }, [responseText]);

  const getIconForWeek = (week: number) => {
    const iconMap = {
      1: Users,
      2: BookOpen,
      3: Zap,
      4: MessageSquare,
      5: Zap,
      6: Sparkles,
      7: Users,
      8: Award,
      9: Crown,
    };
    return iconMap[week as keyof typeof iconMap] || Target;
  };

  const getColorForWeek = (week: number) => {
    const colorMap = {
      1: "from-blue-500 to-cyan-500",
      2: "from-green-500 to-emerald-500",
      3: "from-purple-500 to-pink-500",
      4: "from-orange-500 to-red-500",
      5: "from-indigo-500 to-blue-500",
      6: "from-cyan-500 to-blue-500",
      7: "from-green-500 to-teal-500",
      8: "from-purple-500 to-indigo-500",
      9: "from-yellow-500 to-orange-500",
    };
    return (
      colorMap[week as keyof typeof colorMap] || "from-gray-500 to-gray-600"
    );
  };

  // activeMilestones is only from API now
  const activeMilestones =
    showApiMilestones && milestones.length > 0 ? milestones : [];
  const currentMilestone =
    selectedMilestone ||
    activeMilestones.find((m) => m.week === currentWeek) ||
    activeMilestones[0] ||
    null;
  const completedWeeks = activeMilestones.filter((m) => m.completed).length;
  const progressPercentage = (completedWeeks / totalWeeks) * 100;

  const analytics = {
    tasksCompleted: twinData.completedTasks,
    totalTasks: twinData.totalTasks,
    twinAccuracy: twinData.accuracy,
    weeklyProgress: twinData.weeklyProgress,
    streakDays: twinData.currentStreak,
    timeSpent: twinData.timeSpent,
    focusArea: twinData.focusArea,
    insights: twinData.nextGoal,
  };

  const handleSubmitResponse = async () => {
    if (!currentMilestone) {
      alert("Select a milestone before submitting your response.");
      return;
    }

    const biographyMilestoneId = currentMilestone.id ?? "";

    const payload: Record<string, any> = {
      biographyMilestoneId,
      conversationId: null,
      parentTaskAnswerId: null,
      aiTask: "",
      answer: responseText || "",
      inference: "",
    };

    // Debug: log payload to console as JSON to ensure values are visible
    console.log("Follow-up payload (json):", JSON.stringify(payload));

    // Optimistic UI: apply user's response immediately so submit feels instant
    const userResponseOptimistic = responseText;
    try {
      setResponseText("");
    } catch (e) {
      console.debug("clear response failed", e);
    }
    if (currentMilestone) {
      const optimisticText = userResponseOptimistic;
      // Do not overwrite the seed task; only mark completed optimistically
      setMilestones((prev) =>
        prev.map((m) =>
          String(m.id) === String(currentMilestone.id)
            ? { ...m, completed: true, completedAt: new Date().toISOString() }
            : m,
        ),
      );
      setSelectedMilestone((prev) =>
        prev
          ? { ...prev, completed: true, completedAt: new Date().toISOString() }
          : prev,
      );
    }

    setLoading(true);
    try {
      let pathUsed = "api/biography-milestones/generate-follow-up-task";
      let res = await apiFetch(pathUsed, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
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

      const needWrapper =
        !res.ok &&
        res.status === 400 &&
        text &&
        String(text).toLowerCase().includes("createtaskanswerdto");
      if (needWrapper) {
        pathUsed = "api/biography-milestones/generate-follow-up-task (wrapped)";
        try {
          res = await apiFetch(
            "api/biography-milestones/generate-follow-up-task",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({ createTaskAnswerDto: payload }),
            },
          );
          text = "";
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
        } catch (e) {
          console.debug("wrapped retry failed", e);
        }
      }

      // capture raw response
      try {
        setLastApiResponse(data ?? text ?? { status: res?.status });
      } catch (e) {}

      if (!res.ok) {
        const msg =
          (data && (data.message || data.error)) ||
          text ||
          `HTTP ${res?.status}`;
        console.warn("Failed to create follow-up task:", msg);
        alert("Failed to create follow-up task: " + msg);
        setLoading(false);
        return;
      }

      let answerObj: any = null;
      let aiQuestion: string | undefined;
      const candidates = [data, data?.data, data?.result, data?.value].filter(
        Boolean,
      );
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
        data?.aiQuestion ??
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
            aiTask: aiQuestion ?? created?.aiTask ?? created?.AITask ?? null,
            answer: created?.answer ?? created?.Answer ?? null,
            inference: created?.inference ?? null,
            conversationId: created?.conversationId ?? null,
            parentTaskAnswerId: created?.parentTaskAnswerId ?? null,
            raw: created,
          }
        : null;

      const aiText = normalized?.aiTask ? String(normalized.aiTask).trim() : "";
      const ansText = normalized?.answer
        ? String(normalized.answer).trim()
        : "";
      const lowerAi = aiText.toLowerCase();
      const isUnclear =
        !normalized ||
        !aiText;

      try {
        setResponseText("");
      } catch (e) {
        console.debug("clear response failed", e);
      }

      if (isUnclear) {
        try {
          toast({
            title: "Good effort! Can you add a little more detail?",
            blink: true,
            duration: 3000,
          });
        } catch (e) {
          console.debug("toast", e);
        }
        // AI generation unclear — do not overwrite the existing milestone task. Keep current task as-is.
        setLoading(false);
        return;
      }

      if (normalized) {
        setLastFollowUp(normalized);
      }

      try {
        setLastAnsweredQuestion(
          currentMilestone?.task ?? currentMilestone?.question ?? null,
        );
      } catch (e) {}

      // Replace the current task with the AI question and mark NOT completed so the cycle continues
      if (currentMilestone) {
        const replacementTask =
          normalized?.aiTask ??
          currentMilestone.task ??
          currentMilestone.question ??
          "";
        setMilestones((prev) =>
          prev.map((m) =>
            String(m.id) === String(currentMilestone.id)
              ? {
                  ...m,
                  task: replacementTask,
                  aiTask: replacementTask,
                  completed: false,
                  completedAt: undefined,
                }
              : m,
          ),
        );
        setSelectedMilestone((prev) =>
          prev
            ? {
                ...prev,
                task: replacementTask,
                aiTask: replacementTask,
                completed: false,
                completedAt: undefined,
              }
            : prev,
        );
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Network error while creating follow-up task.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 sm:space-y-3 lg:space-y-4 max-w-full mobile-scroll-safe">
      {/* Personality Course block inserted to replace the CTA link; wide full-page UI */}
      <PersonalityCourseBlock
        milestones={milestones}
        showApiMilestones={showApiMilestones}
        setLastApiResponse={setLastApiResponse}
        setLastFollowUp={setLastFollowUp}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Card className="bg-gradient-to-br from-neural-blue/5 to-electric-teal/5 border-electric-teal/20">
          <CardContent className="p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Target className="h-3 w-3 sm:h-4 sm:w-4 text-electric-teal" />
              <div className="text-sm font-bold text-electric-teal">
                {analytics.tasksCompleted}
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-gray-800 dark:text-gray-200 font-medium">
              Tasks Done
            </div>
            <div className="text-[10px] sm:text-xs text-electric-teal">
              of {analytics.totalTasks}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyber-blue/5 to-neural-blue/5 border-cyber-blue/20">
          <CardContent className="p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap className="h-3 w-3 sm:h-4 sm:w-4 text-cyber-blue" />
              <div className="text-sm font-bold text-cyber-blue">
                {analytics.twinAccuracy}%
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-gray-800 dark:text-gray-200 font-medium">
              Twin Accuracy
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-ai-accent/5 to-electric-teal/5 border-ai-accent/20">
          <CardContent className="p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-ai-accent" />
              <div className="text-sm font-bold text-ai-accent">
                {analytics.weeklyProgress}%
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-gray-800 dark:text-gray-200 font-medium">
              Week Progress
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-neural-blue/5 to-ai-accent/5 border-neural-blue/20">
          <CardContent className="p-2 sm:p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-neural-blue" />
              <div className="text-sm font-bold text-neural-blue">
                {analytics.timeSpent}
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-gray-800 dark:text-gray-200 font-medium">
              This Week
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card className="mb-4 sm:mb-6">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold">Overall Journey</h3>
            <Badge variant="secondary" className="text-[10px] sm:text-xs">
              Week {currentWeek} of {totalWeeks}
            </Badge>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3 mb-2">
            <div
              className="bg-gradient-to-r from-electric-teal to-cyber-blue h-2 sm:h-3 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <p className="text-[10px] sm:text-xs text-gray-800 dark:text-gray-200 font-medium">
            {completedWeeks} weeks completed • {totalWeeks - completedWeeks}{" "}
            weeks remaining
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Milestones;
