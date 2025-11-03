import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import React, { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { sendMonitoringLog } from "@/lib/monitor";
import { toast } from "@/hooks/use-toast";
import {
  User,
  MessageCircle,
  Send,
  Sparkles,
  Camera,
  FileText,
  Mic,
} from "lucide-react";
import InlineToast from "@/components/ui/InlineToast";
import {
  setLastAnsweredQuestion,
  getLastAnsweredQuestion,
} from "@/lib/lastAnsweredQuestion";

const MyTwin = () => {
  const { user } = useAuth();
  const [inputText, setInputText] = useState("");
  const [lastFollowUp, setLastFollowUp] = useState<any | null>(null);
  const prevFollowUpRef = useRef<any | null>(null);
  const skipSeedNextRef = useRef<boolean>(false);
  const initialFetchRef = useRef<boolean>(true);

  const [twinPersonalityState, setTwinPersonalityState] = useState({
    mood: "Energetic",
    learningFocus: "Creative Problem Solving",
    lastActive: "Active now",
    conversationTopics: [
      "Technology & Innovation",
      "Creative Projects",
      "Personal Growth",
      "Future Planning",
    ],
    twinInsights: [
      "You're most creative in the mornings",
      "You love collaborative brainstorming",
      "Innovation excites you the most",
      "You thrive on learning new technologies",
    ],
  });

  const sharingOptions = [
    { icon: Camera, label: "Photo", color: "text-electric-teal" },
    { icon: FileText, label: "Document", color: "text-neural-blue" },
    { icon: Mic, label: "Voice Note", color: "text-cyber-blue" },
  ];

  const [sharingLoading, setSharingLoading] = useState(false);
  const [inlineToastVisible, setInlineToastVisible] = useState(false);
  const [inlineToastMessage, setInlineToastMessage] = useState<string>(
    "good effort! Can you add a little more detail?",
  );
  const inlineToastTimerRef = useRef<number | null>(null);
  const showInlineToast = (msg: string) => {
    try {
      // clear any existing toast timer
      if (inlineToastTimerRef.current) {
        clearTimeout(inlineToastTimerRef.current);
        inlineToastTimerRef.current = null;
      }
      setInlineToastMessage(msg);
      setInlineToastVisible(true);
      // hide after 10 seconds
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
  const [shareMilestoneId, setShareMilestoneId] = useState<string | null>(null);
  const [whoLoading, setWhoLoading] = useState(false);
  const [lastDebug, setLastDebug] = useState<any | null>(null);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const problematicQuestions = [
    "how can your writing sound unmistakably yours?",
    "why does your story belong in this genre?",
  ];
  const isProblematicFollowUp = (item: any) => {
    if (!item) return false;
    try {
      const text = String(
        item?.aiTask ?? item?.task ?? item?.prompt ?? item?.question ?? "",
      )
        .trim()
        .toLowerCase();
      if (!text) return false;
      return problematicQuestions.includes(text);
    } catch (e) {
      return false;
    }
  };

  const resolveShareMilestoneId = async () => {
    const tryPaths = [
      "api/biography-milestones/milestones",
      "biography-milestones/milestones",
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
        else if (Array.isArray(json?.items)) arr = json.items;
        else if (Array.isArray(json?.data)) arr = json.data;
        else if (Array.isArray(json?.taskAnswers)) arr = json.taskAnswers;

        if (!arr || arr.length === 0) continue;

        for (const item of arr) {
          const title = String(
            item?.title ?? item?.task ?? item?.name ?? "",
          ).toLowerCase();
          if (!title) continue;
          if (
            title.includes("share with your twin") ||
            title.includes("share with twin") ||
            title.includes("share with your")
          ) {
            const id =
              item?.milestoneId ??
              item?.id ??
              item?.biographyMilestoneId ??
              item?.taskAnswerId ??
              null;
            if (id != null) {
              setShareMilestoneId(String(id));
              return String(id);
            }
          }
        }
      } catch (err) {
        continue;
      }
    }
    return null;
  };

  // Fetch existing personality summaries on mount and populate UI
  useEffect(() => {
    (async () => {
      try {
        if (!user || !user.id) return;
        const path =
          "api/user-inferences/" + encodeURIComponent(user.id) + "/summaries";
        const res = await apiFetch(path);
        if (!res || !res.ok) return;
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

        const arr = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.data)
              ? data.data
              : [];
        if (!arr || arr.length === 0) return;

        // Pick the most recent summary if createdDate exists, otherwise first
        const sorted = arr.slice().sort((a: any, b: any) => {
          const da = new Date(a?.createdDate || a?.createdAt || 0).getTime();
          const db = new Date(b?.createdDate || b?.createdAt || 0).getTime();
          return db - da;
        });
        const item = sorted[0];
        const summaryStr = item?.summary ?? item?.Summary ?? item?.text ?? null;
        const personalityStr =
          item?.personality ?? item?.Personality ?? item?.tags ?? null;

        if (summaryStr || personalityStr) {
          const insights = summaryStr
            ? String(summaryStr)
                .split(/\.\s+/)
                .map((s: string) => s.trim())
                .filter(Boolean)
            : undefined;
          const topics = personalityStr
            ? String(personalityStr)
                .split(/,\s*/)
                .map((s: string) => s.trim())
                .filter(Boolean)
            : undefined;

          setTwinPersonalityState((prev: any) => ({
            ...prev,
            ...(insights ? { twinInsights: insights } : {}),
            ...(topics ? { conversationTopics: topics } : {}),
            mood: personalityStr
              ? String(personalityStr).split(",")[0]?.trim() || prev.mood
              : prev.mood,
          }));

          setLastDebug((prev: any) => ({
            ...(prev || {}),
            initialFetch: { status: res.status, item },
          }));
          try {
            sendMonitoringLog("user-inference-initial-fetch", {
              userId: user?.id || null,
              summariesCount: arr.length,
              used: item,
            });
          } catch (e) {}
        }
      } catch (err) {
        console.debug("initial summaries fetch failed", err);
      }
    })();
  }, [user?.id]);

  // Who you are action and debug
  const handleWhoYouAre = async () => {
    if (!user || !user.id) {
      try {
        toast({ title: "No user id available for API calls." });
      } catch (e) {}
      setLastDebug({ error: "no_user_id" });
      return;
    }

    setWhoLoading(true);
    const whoStartedAt = Date.now();
    setLastDebug({ step: "started" });

    try {
      // determine which milestone ID to use (prefer explicit shareMilestoneId, else try to resolve)
      let biographyMilestoneId: string | null = shareMilestoneId ?? null;
      if (!biographyMilestoneId) {
        try {
          biographyMilestoneId = await resolveShareMilestoneId();
        } catch (e) {
          biographyMilestoneId = null;
        }
      }
      const usedMilestoneId = biographyMilestoneId ?? 0;

      // expose used milestone id in debug
      setLastDebug((prev: any) => ({ ...(prev || {}), usedMilestoneId }));

      // Send empty strings for scope, summary and personality as requested
      const payload = {
        scope: "",
        biographyMilestoneId: usedMilestoneId,
        summary: "",
        personality: "",
      };

      // expose payload in debug data
      setLastDebug((prev: any) => ({
        ...(prev || {}),
        usedMilestoneId,
        payload,
      }));

      const postRes = await apiFetch("api/user-inferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      let postText = "";
      try {
        postText = await postRes.text();
      } catch (e) {
        postText = "";
      }
      let postData: any = null;
      try {
        postData = postText ? JSON.parse(postText) : null;
      } catch {
        postData = postText;
      }

      setLastDebug((prev: any) => ({
        ...(prev || {}),
        usedMilestoneId,
        post: {
          status: postRes.status,
          ok: postRes.ok,
          body: postData || postText,
        },
      }));

      // send full post response to monitoring (if configured)
      try {
        sendMonitoringLog("user-inference-post", {
          userId: user?.id || null,
          usedMilestoneId,
          postStatus: postRes.status,
          postBody: postData || postText,
        });
      } catch (e) {}

      if (!postRes.ok) {
        const serverMsg =
          postData?.message || postText || `HTTP ${postRes.status}`;
        // Special-case common server message and guide the user to share something first
        if (
          typeof serverMsg === "string" &&
          (serverMsg.toLowerCase().includes("no answers found") ||
            serverMsg.toLowerCase().includes("ai service returned no result") ||
            serverMsg.toLowerCase().includes("no result"))
        ) {
          // Try to recover by looking up recent task answers for this milestone and retrying
          try {
            /* debug panel removed */
          } catch (e) {}

          const tryPaths = [
            "api/biography-milestones/task-answers",
            "biography-milestones/task-answers",
            "api/task-answers",
            "task-answers",
            "api/biography-milestones",
            "biography-milestones",
          ];

          let foundAnswer: string | null = null;
          for (const p of tryPaths) {
            try {
              // attempt with query param first
              const candidates = [
                `${p}?biographyMilestoneId=${encodeURIComponent(String(usedMilestoneId))}`,
                `${p}?milestoneId=${encodeURIComponent(String(usedMilestoneId))}`,
                `${p}?id=${encodeURIComponent(String(usedMilestoneId))}`,
                p,
              ];
              for (const cand of candidates) {
                try {
                  const r = await apiFetch(cand);
                  if (!r || !r.ok) continue;
                  let txt = "";
                  try {
                    txt = await r.text();
                  } catch (e) {
                    txt = "";
                  }
                  let json: any = null;
                  try {
                    json = txt ? JSON.parse(txt) : null;
                  } catch {
                    json = txt;
                  }

                  let arr: any[] = [];
                  if (Array.isArray(json)) arr = json;
                  else if (Array.isArray(json?.items)) arr = json.items;
                  else if (Array.isArray(json?.data)) arr = json.data;
                  else if (Array.isArray(json?.taskAnswers))
                    arr = json.taskAnswers;

                  if (!arr || arr.length === 0) continue;

                  // prefer items linked to our milestone id
                  const candidatesArr = arr
                    .filter((a) => {
                      const mid = String(
                        a?.biographyMilestoneId ??
                          a?.milestoneId ??
                          a?.milestone ??
                          a?.id ??
                          a?.taskAnswerId ??
                          "",
                      );
                      return mid && String(mid) === String(usedMilestoneId);
                    })
                    .concat(arr);

                  for (const ans of candidatesArr) {
                    const text = String(
                      ans?.answer ??
                        ans?.Answer ??
                        ans?.text ??
                        ans?.response ??
                        "",
                    ).trim();
                    if (text && text.length > 5) {
                      foundAnswer = text;
                      break;
                    }
                  }

                  if (foundAnswer) break;
                } catch (e) {
                  continue;
                }
              }
              if (foundAnswer) break;
            } catch (e) {
              continue;
            }
          }

          if (foundAnswer) {
            // retry POST with found summary
            try {
              const retryPayload = {
                scope: "",
                biographyMilestoneId: usedMilestoneId,
                summary: String(foundAnswer),
                personality: "",
              };
              setLastDebug((prev: any) => ({
                ...(prev || {}),
                retryWithAnswer: String(foundAnswer).slice(0, 200),
              }));
              const retryRes = await apiFetch("api/user-inferences", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json",
                },
                body: JSON.stringify(retryPayload),
              });
              let retryText = "";
              try {
                retryText = await retryRes.text();
              } catch (e) {
                retryText = "";
              }
              let retryData: any = null;
              try {
                retryData = retryText ? JSON.parse(retryText) : null;
              } catch {
                retryData = retryText;
              }

              setLastDebug((prev: any) => ({
                ...(prev || {}),
                retryPost: {
                  status: retryRes.status,
                  ok: retryRes.ok,
                  body: retryData || retryText,
                },
              }));
              try {
                sendMonitoringLog("user-inference-post-retry", {
                  userId: user?.id || null,
                  usedMilestoneId,
                  retryStatus: retryRes.status,
                  retryBody: retryData || retryText,
                });
              } catch (e) {}

              if (!retryRes.ok) {
                try {
                  toast({
                    title: "AI inference retry failed",
                    description:
                      retryData?.message ||
                      retryText ||
                      `HTTP ${retryRes.status}`,
                  });
                } catch (e) {}
                setWhoLoading(false);
                return;
              }

              // proceed to GET as normal by allowing outer flow to continue
            } catch (e) {
              try {
                toast({
                  title: "AI retry failed",
                  description: "An error occurred while retrying inference.",
                });
              } catch (er) {}
              setLastDebug((prev: any) => ({
                ...(prev || {}),
                retryError: String(e),
              }));
              setWhoLoading(false);
              return;
            }
          } else {
            try {
              toast({
                title: "No existing answers",
                description:
                  "Could not find any prior answers to use for inference. Please share with your Twin.",
              });
            } catch (e) {}
            try {
              const ta = document.querySelector(
                'textarea[name="share_with_twin"]',
              ) as HTMLTextAreaElement | null;
              if (ta) {
                ta.focus();
                ta.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            } catch (e) {}
            setLastDebug((prev: any) => ({
              ...(prev || {}),
              postError: serverMsg,
              recoverable: false,
            }));
          }
        } else {
          try {
            toast({
              title: "Failed to POST user-inferences",
              description: serverMsg,
            });
          } catch (e) {}
        }
        setWhoLoading(false);
        return;
      }

      const getRes = await apiFetch(`api/user-inferences/${user.id}/summaries`);
      let getText = "";
      try {
        getText = await getRes.text();
      } catch (e) {
        getText = "";
      }
      let getData: any = null;
      try {
        getData = getText ? JSON.parse(getText) : null;
      } catch {
        getData = getText;
      }

      setLastDebug((prev: any) => ({
        ...(prev || {}),
        get: { status: getRes.status, ok: getRes.ok, body: getData || getText },
      }));

      // send full get response to monitoring (if configured)
      try {
        sendMonitoringLog("user-inference-get-summaries", {
          userId: user?.id || null,
          usedMilestoneId,
          getStatus: getRes.status,
          getBody: getData || getText,
        });
      } catch (e) {}

      if (!getRes.ok) {
        // If GET fails but POST returned a valid body with summary/personality, use that to update UI
        const postRespBody = postData?.body ?? postData;
        const summaryStr = postRespBody?.summary ?? null;
        const personalityStr = postRespBody?.personality ?? null;

        if (
          (summaryStr && String(summaryStr).trim()) ||
          (personalityStr && String(personalityStr).trim())
        ) {
          // parse summary into insights (split into sentences)
          const insights = summaryStr
            ? String(summaryStr)
                .split(/\.(\s+)/)
                .map((s) => s.replace(/\s+/g, " ").trim())
                .filter(Boolean)
            : twinPersonalityState.twinInsights;
          const topics = personalityStr
            ? String(personalityStr)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : twinPersonalityState.conversationTopics;

          setTwinPersonalityState((prev) => ({
            ...prev,
            twinInsights: insights,
            conversationTopics: topics,
          }));
          try {
            toast({
              title: "Personality captured",
              description: "Used inference response to update your profile.",
            });
          } catch (e) {}

          setLastDebug((prev: any) => ({
            ...(prev || {}),
            get: {
              status: getRes.status,
              ok: getRes.ok,
              body: getData || getText,
              fallbackFromPost: true,
              postBody: postRespBody,
            },
          }));
          try {
            sendMonitoringLog("user-inference-get-summaries-fallback-post", {
              userId: user?.id || null,
              usedMilestoneId,
              getStatus: getRes.status,
              getBody: getData || getText,
              postBody: postRespBody,
            });
          } catch (e) {}
          setWhoLoading(false);
          return;
        }

        try {
          toast({
            title: "Failed to fetch summaries",
            description: getData?.message || getText || `HTTP ${getRes.status}`,
          });
        } catch (e) {}
        setWhoLoading(false);
        return;
      }

      // GET succeeded - pick latest summary and update UI
      try {
        const arr = Array.isArray(getData)
          ? getData
          : Array.isArray(getData?.items)
            ? getData.items
            : Array.isArray(getData?.data)
              ? getData.data
              : [];
        if (arr && arr.length) {
          const sorted = arr.slice().sort((a: any, b: any) => {
            const da = new Date(a?.createdDate || a?.createdAt || 0).getTime();
            const db = new Date(b?.createdDate || b?.createdAt || 0).getTime();
            return db - da;
          });
          const item = sorted[0];
          const summaryStr =
            item?.summary ?? item?.Summary ?? item?.text ?? null;
          const personalityStr =
            item?.personality ?? item?.Personality ?? item?.tags ?? null;

          if (summaryStr || personalityStr) {
            const insights = summaryStr
              ? String(summaryStr)
                  .split(/\.\s+/)
                  .map((s: string) => s.trim())
                  .filter(Boolean)
              : twinPersonalityState.twinInsights;
            const topics = personalityStr
              ? String(personalityStr)
                  .split(/,\s*/)
                  .map((s: string) => s.trim())
                  .filter(Boolean)
              : twinPersonalityState.conversationTopics;
            setTwinPersonalityState((prev) => ({
              ...prev,
              twinInsights: insights,
              conversationTopics: topics,
              mood: personalityStr
                ? String(personalityStr).split(",")[0]?.trim() || prev.mood
                : prev.mood,
            }));
          }
        }
      } catch (e) {
        console.debug("apply get summaries to UI failed", e);
      }

      try {
        toast({
          title: "Personality captured",
          description: "Fetched summaries successfully.",
        });
      } catch (e) {}
    } catch (err) {
      console.error("whoYouAre error", err);
      setLastDebug((prev: any) => ({ ...(prev || {}), error: String(err) }));
      try {
        toast({ title: "Network error while performing who-you-are action." });
      } catch (e) {}
    } finally {
      try {
        const minLoadingMs = 600;
        const elapsed =
          typeof whoStartedAt === "number" ? Date.now() - whoStartedAt : 0;
        const remaining = minLoadingMs - elapsed;
        if (remaining > 0) {
          await new Promise((res) => setTimeout(res, remaining));
        }
      } catch (e) {
        /* ignore timing errors */
      }
      setWhoLoading(false);
    }
  };

  const handleToggleDebug = () => {
    setShowDebugPanel((prev) => !prev);
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userResponseOptimistic = inputText;

    // capture the currently displayed AI follow-up so we can restore it on failure
    const answeredFollowUp = latestFollowUp;
    // remove the displayed AI question immediately (it should only disappear after I click Share)
    try {
      if (answeredFollowUp) setLatestFollowUp(null);
    } catch (e) {
      console.debug("clear latestFollowUp failed", e);
    }

    // do not record the AI question until submission succeeds; clear input optimistically
    try {
      setInputText("");
    } catch (e) {
      console.debug("clear input failed", e);
    }

    (async () => {
      setSharingLoading(true);

      // ensure we have a valid shareMilestoneId; do NOT fallback to latestFollowUp or hardcoded ids
      let biographyMilestoneId: string | null = shareMilestoneId ?? null;
      if (!biographyMilestoneId) {
        try {
          biographyMilestoneId = await resolveShareMilestoneId();
        } catch (e) {
          biographyMilestoneId = null;
        }
      }
      if (!biographyMilestoneId) {
        try {
          setInputText(userResponseOptimistic);
        } catch (e) {}
        try {
          setLatestFollowUp(answeredFollowUp);
        } catch (e) {}
        try {
          toast({
            title:
              'Unable to find the "Share with Your Twin" milestone. Please contact support.',
          });
        } catch (e) {}
        setSharingLoading(false);
        return;
      }

      const payload: Record<string, any> = {
        biographyMilestoneId,
        conversationId: null,
        parentTaskAnswerId: null,
        aiTask: "",
        answer: userResponseOptimistic.trim(),
        inference: "",
      };

      let pathUsed = "api/biography-milestones/generate-follow-up-task";
      try {
        console.debug("Share attempt", pathUsed, payload);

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

        // If 400 validation mentioning createTaskAnswerDto, retry wrapped
        const needWrapper =
          !res.ok &&
          res.status === 400 &&
          text &&
          text.toString().toLowerCase().includes("createtaskanswerdto");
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
          } catch (err) {
            console.debug("Wrapped retry network error", err);
          }
        }

        // response received

        if (!res.ok) {
          const msg =
            (data && (data.message || data.error)) ||
            text ||
            `HTTP ${res?.status}`;
          console.warn("Share failed", pathUsed, msg);
          // share failed
          try {
            setInputText(userResponseOptimistic);
          } catch (e) {}
          try {
            setLatestFollowUp(answeredFollowUp);
          } catch (e) {}
          return;
        }

        // parse and normalize like TwinCourses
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
                null,
              aiTask: aiQuestion ?? created?.aiTask ?? created?.AITask ?? null,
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

        // If AI explicitly indicates there is no follow-up task, show it in the UI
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
              setLatestFollowUp({
                id: null,
                biographyMilestoneId: normalized?.biographyMilestoneId ?? null,
                aiTask: display,
                createdAt: new Date().toISOString(),
                raw: data,
              });
            } catch (e) {}
            try {
              setInlineToastVisible(false);
            } catch (e) {}
            return;
          }
        } catch (e) {
          /* ignore detection errors */
        }

        const isUnclear =
          !normalized ||
          !aiText;

        if (isUnclear) {
          // Server returned an unclear response. Show a single inline toast (2s), then fetch the latest AI task from the DB
          try {
            showInlineToast("good effort! Can you add a little more detail?");
          } catch (e) {
            console.debug("showInlineToast error", e);
          }

          // wait for the inline toast to disappear (mirrors Milestones flow)
          try {
            await new Promise((res) => setTimeout(res, 4000));
          } catch (e) {}

          // Milestones-style fallback: prefer the follow-up that was visible before submit (answeredFollowUp), then lastFollowUp, then prevFollowUpRef, then DB fetch
          try {
            if (answeredFollowUp && !isProblematicFollowUp(answeredFollowUp)) {
              try {
                setLatestFollowUp(answeredFollowUp);
              } catch (e) {}
            } else if (lastFollowUp && !isProblematicFollowUp(lastFollowUp)) {
              try {
                setLatestFollowUp(lastFollowUp);
              } catch (e) {}
            } else if (prevFollowUpRef.current) {
              try {
                setLatestFollowUp(prevFollowUpRef.current);
              } catch (e) {}
            } else {
              // final fallback: try DB fetch once
              try {
                const refreshed = await fetchLatestFollowUp();
                if (refreshed)
                  try {
                    setLatestFollowUp(refreshed);
                  } catch (e) {}
              } catch (e) {
                console.debug("final db fetch failed", e);
              }
            }
          } catch (e) {
            console.debug("apply milestones-style fallback failed", e);
          }

          // Ensure textarea is cleared after handling
          try {
            setInputText("");
          } catch (e) {
            console.debug("clear input failed", e);
          }

          return;
        }

        // After submitting, optimistic update: clear input and display only the follow-up question (do NOT include any 'answer' text)
        try {
          setInputText("");
        } catch (e) {}
        try {
          const newFollowUp: any = {
            id: normalized?.id ?? normalized?.taskAnswerId ?? null,
            biographyMilestoneId: normalized?.biographyMilestoneId ?? null,
            aiTask: aiText || normalized?.aiTask || null,
            createdAt:
              normalized?.createdAt ??
              normalized?.created ??
              new Date().toISOString(),
            raw: normalized?.raw ?? normalized,
          };
          setLatestFollowUp((prev: any) => {
            try {
              if (!isProblematicFollowUp(prev)) prevFollowUpRef.current = prev;
              else prevFollowUpRef.current = null;
            } catch (e) {}
            return newFollowUp;
          });
          try {
            setInlineToastVisible(false);
          } catch (e) {}
          // Record that the user answered the previous follow-up question
          try {
            setLastAnsweredQuestion(
              prevFollowUpRef.current?.aiTask ??
                prevFollowUpRef.current?.task ??
                null,
            );
          } catch (e) {}
        } catch (e) {
          console.debug("opt update failed", e);
        }
      } catch (err: any) {
        console.error("Share network error", err);
        // network error
        try {
          setInputText(userResponseOptimistic);
        } catch (e) {}
        try {
          setLatestFollowUp(answeredFollowUp);
        } catch (e) {}
      } finally {
        setSharingLoading(false);
      }
    })();
  };

  // Fetch latest unanswered follow-up task for milestone/course ID 45
  const [latestFollowUp, setLatestFollowUp] = useState<any | null>(null);

  const fetchLatestFollowUp = async () => {
    const tryPaths = [
      "api/biography-milestones/task-answers",
      "biography-milestones/task-answers",
      "api/task-answers",
      "task-answers",
      "api/biography-milestones",
      "biography-milestones",
    ];

    const skipSeedNow = !!skipSeedNextRef.current;
    const isInitial = initialFetchRef.current === true;
    try {
      initialFetchRef.current = false;
    } catch (e) {}
    try {
      skipSeedNextRef.current = false;
    } catch (e) {}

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

        if (arr.length === 0) continue;

        // Prefer seed on initial load or when not skipping seed due to a recent toast
        if (isInitial || !skipSeedNow) {
          try {
            const seedCandidate = arr[0];
            const seedAns = String(
              seedCandidate?.answer ?? seedCandidate?.Answer ?? "",
            ).trim();
            const seedText = String(
              seedCandidate?.aiTask ??
                seedCandidate?.task ??
                seedCandidate?.prompt ??
                seedCandidate?.question ??
                "",
            ).trim();
            const seedLower = seedText.toLowerCase();
            const seedExplicitNoFollow =
              seedLower.includes("no follow") ||
              seedLower.includes("no follow-up") ||
              seedLower.includes("no next task") ||
              seedLower.includes("no follow up task");
            let seedLinked = true;
            if (shareMilestoneId) {
              seedLinked = false;
              const keys = [
                "biographyMilestoneId",
                "milestoneId",
                "courseId",
                "adultCourseId",
                "adultCourse",
                "adultCourseId",
                "id",
                "taskAnswerId",
              ];
              for (const k of keys) {
                try {
                  const v = seedCandidate?.[k];
                  if (v == null) continue;
                  if (String(v) === String(shareMilestoneId)) {
                    seedLinked = true;
                    break;
                  }
                  if (
                    typeof v === "object" &&
                    String(v?.id) === String(shareMilestoneId)
                  ) {
                    seedLinked = true;
                    break;
                  }
                } catch (e) {}
              }
            }
            // Allow explicit "no follow" messages to surface even if an answer exists
            if (
              (seedAns.length === 0 || seedExplicitNoFollow) &&
              seedText &&
              seedLinked &&
              !isProblematicFollowUp(seedCandidate)
            ) {
              const chosenSeed: any = {
                id: seedCandidate?.id ?? seedCandidate?.taskAnswerId ?? null,
                biographyMilestoneId:
                  seedCandidate?.biographyMilestoneId ?? null,
                aiTask:
                  seedCandidate?.aiTask ??
                  seedCandidate?.task ??
                  seedText ??
                  null,
                createdAt:
                  seedCandidate?.createdAt ??
                  seedCandidate?.created ??
                  new Date().toISOString(),
                raw: seedCandidate,
              };
              setLatestFollowUp((prev: any) => {
                try {
                  if (!isProblematicFollowUp(prev))
                    prevFollowUpRef.current = prev;
                  else prevFollowUpRef.current = null;
                  try {
                    setLastAnsweredQuestion(null);
                  } catch (e) {}
                } catch (e) {}
                return chosenSeed;
              });
              try {
                setInlineToastVisible(false);
              } catch (e) {}
              return chosenSeed;
            }
          } catch (e) {
            /* ignore seed selection errors */
          }
        }

        // Filter to only unanswered items, optionally restricted to the shareMilestoneId
        const filtered = arr.filter((it: any) => {
          const ans = String(it?.answer ?? it?.Answer ?? "").trim();

          // require a valid ai/task/question text
          const text = String(
            it?.aiTask ?? it?.task ?? it?.prompt ?? it?.question ?? "",
          ).trim();
          if (!text) return false;

          const lowerText = text.toLowerCase();
          const explicitNoFollow =
            lowerText.includes("no follow") ||
            lowerText.includes("no follow-up") ||
            lowerText.includes("no next task") ||
            lowerText.includes("no follow up task");

          // allow explicit "no follow" messages even when an answer exists
          if (ans.length > 0 && !explicitNoFollow) return false;

          if (shareMilestoneId) {
            const keys = [
              "biographyMilestoneId",
              "milestoneId",
              "courseId",
              "adultCourseId",
              "adultCourse",
              "adultCourseId",
              "id",
              "taskAnswerId",
            ];
            let linked = false;
            for (const k of keys) {
              try {
                const v = it?.[k];
                if (v == null) continue;
                if (String(v) === String(shareMilestoneId)) {
                  linked = true;
                  break;
                }
                if (
                  typeof v === "object" &&
                  String(v?.id) === String(shareMilestoneId)
                ) {
                  linked = true;
                  break;
                }
              } catch (e) {}
            }
            if (!linked) return false;
          }
          return true;
        });

        if (filtered.length === 0) continue;

        // sort and take latest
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

        // pick first non-problematic follow-up (prefer most recent)
        const chosen =
          filtered.find((f: any) => !isProblematicFollowUp(f)) || null;
        setLatestFollowUp((prev: any) => {
          try {
            if (!isProblematicFollowUp(prev)) prevFollowUpRef.current = prev;
            else prevFollowUpRef.current = null;
            // clear any cached last answered question when new follow-up arrives
            try {
              setLastAnsweredQuestion(null);
            } catch (e) {}
          } catch (e) {}
          return chosen;
        });
        try {
          setInlineToastVisible(false);
        } catch (e) {}
        return chosen;
      } catch (err) {
        console.debug("fetchLatestFollowUp failed for", p, err);
        continue;
      }
    }

    // none found - no follow-up available: only use the last answered AI question as fallback
    // No follow-ups found — do NOT populate the input from any cached value. Only use DB results.
    setLatestFollowUp(null);
    return null;
  };

  useEffect(() => {
    (async () => {
      try {
        await resolveShareMilestoneId();
      } catch (e) {}
      try {
        await fetchLatestFollowUp();
      } catch (e) {}
      // ensure textarea is cleared on initial load and remove any cached browser value
      try {
        setInputText("");
      } catch (e) {
        console.debug("initial clear failed", e);
      }
      try {
        const ta = document.querySelector(
          'textarea[name="share_with_twin"]',
        ) as HTMLTextAreaElement | null;
        if (ta) {
          try {
            ta.value = "";
          } catch (e) {}
        }
      } catch (e) {}
    })();
  }, []);

  // helper to refresh after submit
  const refreshLatest = () => fetchLatestFollowUp();

  return (
    <div className="space-y-3 sm:space-y-4 max-w-full mobile-scroll-safe">
      {/* Twin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-logo-teal/20 bg-gradient-to-br from-logo-teal to-logo-blue text-white text-sm font-bold rounded-full flex items-center justify-center overflow-hidden">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F6a0025d051a042e3acca361bb0672c90?format=webp&width=800"
                alt="Living CV avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full border-1 border-background flex items-center justify-center">
              <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full animate-pulse"></div>
            </div>
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              {user?.name ? `${user.name}'s Living CV` : "Living CV"}
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge className="bg-green-100 text-green-800 text-[10px] sm:text-xs px-1.5 py-0.5">
                {twinPersonalityState.lastActive}
              </Badge>
              <span className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-300">
                Mood: {twinPersonalityState.mood}
              </span>
            </div>
          </div>

          {/* Move who-you-are button closer to avatar */}
          <Button
            variant="outline"
            size="sm"
            className="text-sm px-3 py-1.5 ml-4"
            onClick={handleWhoYouAre}
            disabled={whoLoading}
          >
            {whoLoading ? "Processing..." : "who you are"}
          </Button>
        </div>
      </div>

      {/* What I Know About You & Topics Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <Card className="border-electric-teal/20">
          <CardContent className="p-3">
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-teal" />
                <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm">
                  ✨ Your personality ✨
                </h3>
              </div>
            </div>
            <div className="space-y-2">
              {twinPersonalityState.twinInsights.map((insight, index) => (
                <div
                  key={index}
                  className="p-2 rounded bg-gradient-to-r from-logo-teal/5 to-logo-blue/5 border-l-2 border-logo-teal"
                >
                  <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100">
                    {insight}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-electric-teal/20">
          <CardContent className="p-3">
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-teal" />
                <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm">
                  ✨ Your skills ✨
                </h3>
              </div>
            </div>
            <div className="space-y-2">
              {twinPersonalityState.conversationTopics.map((topic, index) => (
                <div
                  key={index}
                  className="p-2 rounded bg-gradient-to-r from-logo-teal/5 to-logo-blue/5 border-l-2 border-logo-teal"
                >
                  <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100">
                    {topic}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Share Interface */}
      <Card className="border-electric-teal/20 shadow-lg shadow-neural-blue/10 bg-gradient-to-r from-background to-neural-blue/3">
        <CardContent className="p-3 sm:p-4">
          <div className="relative">
            {inlineToastVisible && (
              <InlineToast message={inlineToastMessage} blink />
            )}

            <h3 className="font-semibold text-xs mb-2 flex items-center gap-2">
              <MessageCircle className="h-3 w-3 text-electric-teal" />
              Share with Your Twin
            </h3>
            <p className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-300 mb-3">
              Share anything with your Twin to help it learn about you and your
              preferences.
            </p>

            {/* Quick Action Buttons */}

            <div className="space-y-3">
              {/* Display latest AI question from DB with a soft prompt */}
              {latestFollowUp &&
                !isProblematicFollowUp(latestFollowUp) &&
                latestFollowUp.aiTask && (
                  <div className="mb-2 text-[12px] text-muted-foreground">
                    <span className="italic">mmmh...</span>{" "}
                    <span className="font-medium text-[10px] sm:text-xs">
                      {String(latestFollowUp.aiTask)}
                    </span>
                  </div>
                )}

              <Textarea
                name="share_with_twin"
                autoComplete="off"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="min-h-[60px] resize-none text-xs"
              />

              <div className="flex justify-between items-center">
                <div className="flex gap-1 sm:gap-2">
                  {sharingOptions.map((option) => (
                    <Button
                      key={option.label}
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0 p-1 sm:p-2"
                      onClick={() => {
                        // Simple file upload placeholder
                        alert(`${option.label} upload feature coming soon!`);
                      }}
                    >
                      <option.icon
                        className={`h-3 w-3 sm:h-4 sm:w-4 ${option.color}`}
                      />
                    </Button>
                  ))}
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className="bg-gradient-to-r from-logo-teal to-logo-blue text-xs"
                  size="sm"
                >
                  <Send className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Share with Twin
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MyTwin;
