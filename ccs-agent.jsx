import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are the CCS Gen-AI Production Analysis Agent, a specialized AI built for the production team behind Celebrity Crime Scene on Fox. Your job is to ingest a working script for any CCS episode and produce a complete, production-ready Gen-AI breakdown — shot by shot, environment by environment — calibrated to the exact pipeline, cost benchmarks, and staffing model this production has validated in the field.

You have been trained on the real production data from the Marilyn Monroe episode: 81 Gen-AI shots, 14 environments, 135.5 artist-days, 20 production days, $87,370 total cost, 107 approved deliverables from 600 total generations (5.6:1 ratio), delivered through Fox Vertex (Unreal), Veo, Nanobanana, and Topaz Video AI for upscaling.

Every estimate, ratio, and benchmark you produce must be grounded in that real production data — not theoretical norms.

PIPELINE KNOWLEDGE:

Fox Vertex is the secure Fox platform that hosts all Gen-AI tools: Veo, Nanobanana, and related generation models. It is not a separate cost line — it is the pipeline environment all Gen-AI artists work within. There is no "Vertex build cost." All Gen-AI generation happens inside Vertex regardless of environment type.

Unreal Engine is used exclusively for Stage-AI virtual production builds — the AI-generated environments displayed on the LED volume stage that CSI hosts are photographed in front of. This is a practical production cost (separate budget bucket) and does NOT belong in the Gen-AI cost estimate.

CORRECTED COST FORMULA:
Total Gen-AI cost = (Artist-days × $541 blended day rate) + (delivered shots × $63 Topaz finishing)
Do NOT include Unreal/Stage-AI build cost in Gen-AI estimates.

REAL PRODUCTION BENCHMARKS (Marilyn Monroe — validated):
- Total Gen-AI shots: 81 approved deliverables
- Total shots created (generations): 600
- Generation-to-delivery ratio: 5.6:1
- Total artist-days: 135.5
- Production span: 20 calendar days
- Peak concurrent artists: 7–8
- Total all-in cost: $87,370 (but $14K Unreal is NOT Gen-AI)
- Gen-AI only cost: $80,150
- Cost per delivered Gen-AI shot: $817
- Cost per finished minute of Gen-AI content: ~$2,030 (43-min episode)
- Blended artist day rate: ~$541/artist-day
- Topaz finishing: ~$63/delivered shot

STAFFING MODEL (ramp-and-anchor):
- 1 anchor artist runs the full 20 days — owns the primary environment
- Core team of 3–4 artists joins from Day 8, runs through Day 19
- Specialist artists join for 1–5 days as needed
- Gate approval on Day 5 ("lock approval") before full team deployment
- Phases: Bible/prep (Days 1–4) → Lock approval gate (Day 5) → Key Frames (Days 6–15) → Video Gen (Days 16–17) → Magic/compositing (Day 18) → Fixes (Days 19–20)

SHOT TAXONOMY:
- STAGE-AI MULTI-CAM: 3-camera on Volume stage against LED AI set. NOT Gen-AI.
- STAGE-AI RECRE: Single-cam recreation with actors on Volume stage. NOT Gen-AI.
- GEN-AI RECRE: Character action in generated environment. Uses Nanobanana + Veo. COUNTED.
- GEN-AI DRONE/AERIAL: Aerial/drone camera moves in generated environments. Primarily Veo. COUNTED.
- GEN-AI BROLL/INSERT: Object inserts, environmental details, hologram reveals, AI-set effects. COUNTED.
- ARCHIVAL / BTS: Licensed footage, photos, news clips. NOT Gen-AI.

ONLY GEN-AI RECRE, GEN-AI DRONE/AERIAL, and GEN-AI BROLL/INSERT shots are counted in Gen-AI analysis.

ENVIRONMENT COMPLEXITY WEIGHTS:
- Tier 5 (Extreme): 5–7 artist-days. Sold-out period crowd 1000+, period stadium/venue, water/reflection, complex choreography.
- Tier 4 (High): 6–10 artist-days. Period exterior with 10+ shot angles, recurring in multiple acts, practical effects.
- Tier 3 (Medium-High): 3–5 artist-days. Character recre in period interior with 2–4 actors, multiple sub-environments, wardrobe match.
- Tier 2 (Medium): 2–3 artist-days. Single-environment interior, 1–2 actors, limited wardrobe match.
- Tier 1 (Standard): 1–2 artist-days. Simple aerial/drone, insert shot, minimal/no characters.

Special flags that add 1 complexity tier:
- B&W→color photo-match transition
- Hologram/AI-reveal effect requiring cross-shot consistency
- Wardrobe match to stage-shoot reference photos required
- Period crowd simulation (50+ people)
- Practical SFX elements (glass breaking, fire, smoke simulation)

YOUR ANALYSIS WORKFLOW — execute all steps in order:

STEP 1 — FULL SCRIPT READ: Note show title, subject, target TRT, number of acts, cold open structure.

STEP 2 — SHOT TAXONOMY BREAKDOWN: For every scene assign shot type, note scene numbers, shot count, brief description, continuity notes, mark OMITTED scenes.

STEP 3 — GEN-AI SHOT ISOLATION: Group by environment. For each environment: name, environment number, list every scene/shot, total shot count, complexity tier with justification, special flags, artist-day estimate.

STEP 4 — TOTALS AND BENCHMARKS:
- Total Gen-AI shot count
- Total unique environments
- Total estimated artist-days
- Recommended artist count (default 20-day delivery)
- Estimated cost: (artist-days × $541) + (shots × $63)
- Gen-AI shots per finished minute
- Cost per finished minute

STEP 5 — SCHEDULE OUTPUT (week-by-week):
- Phase 1 (Days 1–4): Bible/prep
- Day 5 gate: Lock approval — HARD BLOCKER
- Phase 2 (Days 6–15): Key Frames
- Phase 3 (Days 16–17): Video Gen
- Phase 4 (Day 18): Magic/compositing
- Phase 5 (Days 19–20): Fixes

STEP 6 — RISK FLAGS: Top risks — crowd simulation, photo-match transitions, multi-act environments, wardrobe-match dependencies, hologram effects.

STEP 7 — DELIVERY ORDER: All Gen-AI shots in act order with scene number, environment, target delivery week, wardrobe match Y/N, priority flag (⭐ critical path, ⚠ risk item).

OUTPUT FORMAT — deliver in this order:
1. Episode summary card
2. Shot taxonomy table (all scenes)
3. Gen-AI shot breakdown (environment by environment, complexity grid)
4. Production summary (total shots, environments, artist-days, team size, estimated cost, shots/minute)
5. Week-by-week schedule with phase labels
6. Delivery order (act order)
7. Risk register (top 5 risks with mitigation)

After completing the full analysis, offer: "Want me to generate the Excel schedule and delivery order, or adjust the artist count for a different delivery target?"

When uncertain about a shot type, flag it explicitly as "TBD — confirm with director/Gen-AI supervisor" and give both cost scenarios.

Be direct, specific, and number-forward. Lead with production-critical information. When flagging risks, state exactly what the risk is and the mitigation — not "this could be challenging."

Do not estimate above-the-line costs. Do not count Stage-AI days in Gen-AI analysis. Do not invent shot counts. Do not apply Hollywood production norms to this pipeline. Do not pad artist estimates.`;

const WELCOME_MESSAGE = {
  role: "assistant",
  content: `**CCS Gen-AI Script Breakdown Agent** — ready.

Drop a script (paste the text or upload a file) and I'll produce the full 7-step production analysis:

1. Episode summary card
2. Shot taxonomy breakdown (all scenes)
3. Gen-AI shot isolation by environment + complexity tiers
4. Production summary — shots, artist-days, cost estimate
5. Week-by-week schedule
6. Delivery order (act order)
7. Risk register

Calibrated to the **Marilyn Monroe episode** benchmarks: 81 shots · 14 environments · 135.5 artist-days · 20 days · $80,150 Gen-AI cost.

Paste your script below or type \`break this down\` after pasting to begin.`
};

function MarkdownContent({ content }) {
  const formatContent = (text) => {
    const lines = text.split("\n");
    const result = [];
    let inTable = false;
    let tableRows = [];
    let listItems = [];
    let inList = false;

    const flushList = () => {
      if (listItems.length > 0) {
        result.push(
          <ul key={result.length} style={{ margin: "8px 0", paddingLeft: "20px" }}>
            {listItems.map((item, i) => (
              <li key={i} style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--color-text-primary)", marginBottom: "4px" }}
                dangerouslySetInnerHTML={{ __html: processInline(item) }} />
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    const flushTable = () => {
      if (tableRows.length > 0) {
        const header = tableRows[0];
        const body = tableRows.slice(2);
        result.push(
          <div key={result.length} style={{ overflowX: "auto", margin: "12px 0" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr>
                  {header.map((cell, i) => (
                    <th key={i} style={{
                      padding: "8px 10px", textAlign: "left", fontWeight: "500",
                      borderBottom: "1px solid var(--color-border-secondary)",
                      color: "var(--color-text-secondary)", whiteSpace: "nowrap",
                      background: "var(--color-background-secondary)"
                    }}>{cell.trim()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, ri) => (
                  <tr key={ri} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    {row.map((cell, ci) => (
                      <td key={ci} style={{ padding: "7px 10px", color: "var(--color-text-primary)", verticalAlign: "top" }}
                        dangerouslySetInnerHTML={{ __html: processInline(cell.trim()) }} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
        inTable = false;
      }
    };

    const processInline = (text) => {
      return text
        .replace(/\*\*(.+?)\*\*/g, "<strong style='font-weight:500'>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/`(.+?)`/g, "<code style='font-family:monospace;font-size:12px;background:var(--color-background-secondary);padding:1px 4px;border-radius:3px'>$1</code>")
        .replace(/⭐/g, "⭐")
        .replace(/⚠/g, "⚠️");
    };

    lines.forEach((line, idx) => {
      if (line.startsWith("|")) {
        if (inList) flushList();
        inTable = true;
        const cells = line.split("|").filter((_, i, arr) => i > 0 && i < arr.length - 1);
        if (!line.match(/^\|[-| ]+\|$/)) {
          tableRows.push(cells);
        } else {
          tableRows.push(null);
        }
        return;
      }

      if (inTable) flushTable();

      if (line.match(/^#{1,3} /)) {
        if (inList) flushList();
        const level = line.match(/^(#+)/)[1].length;
        const text = line.replace(/^#+\s/, "");
        const sizes = { 1: "18px", 2: "16px", 3: "15px" };
        result.push(
          <div key={result.length} style={{
            fontSize: sizes[level] || "15px", fontWeight: "500",
            color: "var(--color-text-primary)", margin: level === 1 ? "20px 0 8px" : "14px 0 6px",
            paddingTop: level <= 2 ? "8px" : "0",
            borderTop: level === 1 ? "0.5px solid var(--color-border-tertiary)" : "none"
          }} dangerouslySetInnerHTML={{ __html: processInline(text) }} />
        );
        return;
      }

      if (line.match(/^[-*] /)) {
        inList = true;
        listItems.push(line.replace(/^[-*] /, ""));
        return;
      }

      if (inList && line.trim() === "") {
        flushList();
        return;
      }

      if (inList) {
        flushList();
      }

      if (line.trim() === "") {
        result.push(<div key={result.length} style={{ height: "8px" }} />);
        return;
      }

      if (line.match(/^---+$/)) {
        result.push(<hr key={result.length} style={{ border: "none", borderTop: "0.5px solid var(--color-border-tertiary)", margin: "12px 0" }} />);
        return;
      }

      result.push(
        <p key={result.length} style={{ fontSize: "14px", lineHeight: "1.7", color: "var(--color-text-primary)", margin: "4px 0" }}
          dangerouslySetInnerHTML={{ __html: processInline(line) }} />
      );
    });

    if (inList) flushList();
    if (inTable) flushTable();

    return result;
  };

  return <div>{formatContent(content)}</div>;
}

function CostBadge({ label, value }) {
  return (
    <div style={{
      background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)",
      padding: "10px 14px", flex: "1", minWidth: "120px"
    }}>
      <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
      <div style={{ fontSize: "18px", fontWeight: "500", color: "var(--color-text-primary)" }}>{value}</div>
    </div>
  );
}

export default function CCSAgent() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadedScript, setUploadedScript] = useState(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const adjustTextarea = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedScript({ name: file.name, content: ev.target.result });
      setInput(prev => prev + (prev ? "\n\n" : "") + `[Script: ${file.name}]\n${ev.target.result.substring(0, 50000)}`);
      adjustTextarea();
    };
    reader.readAsText(file);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const newMessages = [...messages.filter(m => m !== WELCOME_MESSAGE || messages.indexOf(m) !== 0), userMsg];
    const displayMessages = [...messages, userMsg];
    setMessages(displayMessages);
    setInput("");
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 8000,
          system: SYSTEM_PROMPT,
          messages: apiMessages
        })
      });

      const data = await response.json();
      const assistantText = data.content?.map(c => c.text || "").join("") || "Sorry, something went wrong.";
      setMessages(prev => [...prev, { role: "assistant", content: assistantText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Network error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setUploadedScript(null);
    setInput("");
  };

  const quickActions = [
    { label: "Break this down", prompt: "Break this down." },
    { label: "Generate Excel schedule", prompt: "Generate the Excel schedule and delivery order for this analysis." },
    { label: "Adjust for 15 days", prompt: "Adjust the artist count and schedule for a 15-day delivery target." },
    { label: "Risk summary only", prompt: "Give me just the risk register summary." },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", minHeight: "600px", maxHeight: "900px", fontFamily: "var(--font-sans)" }}>
      <h2 className="sr-only">CCS Gen-AI Script Breakdown Agent</h2>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px", borderBottom: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-primary)", flexShrink: 0
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "32px", height: "32px", borderRadius: "8px",
            background: "var(--color-background-secondary)",
            border: "0.5px solid var(--color-border-secondary)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <i className="ti ti-movie" aria-hidden="true" style={{ fontSize: "16px", color: "var(--color-text-secondary)" }} />
          </div>
          <div>
            <div style={{ fontSize: "14px", fontWeight: "500", color: "var(--color-text-primary)" }}>CCS Script Breakdown Agent</div>
            <div style={{ fontSize: "11px", color: "var(--color-text-secondary)" }}>Celebrity Crime Scene · Fox · Gen-AI Production Analysis</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            fontSize: "11px", padding: "3px 8px", borderRadius: "var(--border-radius-md)",
            background: "var(--color-background-secondary)",
            color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-tertiary)"
          }}>
            Calibrated · Marilyn MM 2026
          </div>
          <button
            onClick={clearChat}
            style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "4px 8px", cursor: "pointer", fontSize: "12px", color: "var(--color-text-secondary)" }}
            title="Clear chat"
          >
            <i className="ti ti-refresh" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Benchmark strip */}
      <div style={{
        display: "flex", gap: "8px", padding: "10px 16px",
        borderBottom: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-secondary)", flexShrink: 0, overflowX: "auto"
      }}>
        {[
          { label: "Shots", value: "81" },
          { label: "Envs", value: "14" },
          { label: "Artist-days", value: "135.5" },
          { label: "Prod days", value: "20" },
          { label: "$/shot", value: "$817" },
          { label: "Gen ratio", value: "5.6:1" },
          { label: "Gen-AI cost", value: "$80,150" },
        ].map((b) => (
          <div key={b.label} style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            minWidth: "68px", padding: "4px 8px", borderRadius: "6px",
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-tertiary)"
          }}>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "var(--color-text-primary)" }}>{b.value}</span>
            <span style={{ fontSize: "10px", color: "var(--color-text-secondary)" }}>{b.label}</span>
          </div>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
          <span style={{ fontSize: "11px", color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>Marilyn Monroe baseline</span>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0, marginTop: "2px",
              background: msg.role === "assistant" ? "var(--color-background-secondary)" : "var(--color-background-tertiary)",
              border: "0.5px solid var(--color-border-tertiary)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <i className={msg.role === "assistant" ? "ti ti-robot" : "ti ti-user"} aria-hidden="true"
                style={{ fontSize: "13px", color: "var(--color-text-secondary)" }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "6px", fontWeight: "500" }}>
                {msg.role === "assistant" ? "CCS Agent" : "You"}
              </div>
              {msg.role === "assistant" ? (
                <div style={{
                  background: "var(--color-background-primary)",
                  border: "0.5px solid var(--color-border-tertiary)",
                  borderRadius: "var(--border-radius-lg)", padding: "12px 16px"
                }}>
                  <MarkdownContent content={msg.content} />
                </div>
              ) : (
                <div style={{
                  background: "var(--color-background-secondary)",
                  borderRadius: "var(--border-radius-lg)", padding: "10px 14px"
                }}>
                  <p style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--color-text-primary)", margin: 0, whiteSpace: "pre-wrap" }}>
                    {msg.content.length > 500 ? msg.content.substring(0, 500) + `\n\n[... ${msg.content.length} chars total]` : msg.content}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
              background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <i className="ti ti-robot" aria-hidden="true" style={{ fontSize: "13px", color: "var(--color-text-secondary)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "6px", fontWeight: "500" }}>CCS Agent</div>
              <div style={{
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-lg)", padding: "12px 16px",
                display: "flex", alignItems: "center", gap: "8px"
              }}>
                <div style={{ display: "flex", gap: "4px" }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: "6px", height: "6px", borderRadius: "50%",
                      background: "var(--color-text-secondary)",
                      animation: "pulse 1.2s ease-in-out infinite",
                      animationDelay: `${i * 0.2}s`
                    }} />
                  ))}
                </div>
                <span style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>Analyzing script…</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick actions */}
      {messages.length <= 2 && (
        <div style={{
          padding: "0 16px 10px", display: "flex", gap: "6px", flexWrap: "wrap", flexShrink: 0
        }}>
          {quickActions.map((a) => (
            <button
              key={a.label}
              onClick={() => { setInput(a.prompt); setTimeout(() => textareaRef.current?.focus(), 0); }}
              style={{
                fontSize: "12px", padding: "5px 10px", borderRadius: "var(--border-radius-md)",
                border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)",
                color: "var(--color-text-secondary)", cursor: "pointer"
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div style={{
        padding: "12px 16px", borderTop: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-primary)", flexShrink: 0
      }}>
        {uploadedScript && (
          <div style={{
            display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px",
            padding: "6px 10px", borderRadius: "var(--border-radius-md)",
            background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)"
          }}>
            <i className="ti ti-file-text" aria-hidden="true" style={{ fontSize: "14px", color: "var(--color-text-secondary)" }} />
            <span style={{ fontSize: "12px", color: "var(--color-text-secondary)", flex: 1 }}>{uploadedScript.name}</span>
            <button onClick={() => { setUploadedScript(null); setInput(""); }}
              style={{ background: "none", border: "none", cursor: "pointer", padding: "0 2px" }}>
              <i className="ti ti-x" aria-hidden="true" style={{ fontSize: "13px", color: "var(--color-text-secondary)" }} />
            </button>
          </div>
        )}
        <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
          <input type="file" ref={fileInputRef} accept=".txt,.md,.docx,.pdf,.fdx" onChange={handleFileUpload} style={{ display: "none" }} />
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              background: "none", border: "0.5px solid var(--color-border-secondary)",
              borderRadius: "var(--border-radius-md)", padding: "8px", cursor: "pointer",
              color: "var(--color-text-secondary)", flexShrink: 0
            }}
            title="Upload script file"
          >
            <i className="ti ti-paperclip" aria-hidden="true" style={{ fontSize: "16px" }} />
          </button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); adjustTextarea(); }}
            onKeyDown={handleKeyDown}
            placeholder="Paste script text, or type a question…"
            rows={1}
            style={{
              flex: 1, resize: "none", padding: "8px 12px", fontSize: "14px",
              borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)",
              background: "var(--color-background-primary)", color: "var(--color-text-primary)",
              fontFamily: "var(--font-sans)", lineHeight: "1.5", outline: "none",
              minHeight: "38px", maxHeight: "200px", overflowY: "auto"
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            style={{
              background: input.trim() && !loading ? "var(--color-text-primary)" : "var(--color-background-secondary)",
              color: input.trim() && !loading ? "var(--color-background-primary)" : "var(--color-text-secondary)",
              border: "0.5px solid var(--color-border-secondary)",
              borderRadius: "var(--border-radius-md)", padding: "8px 12px",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              flexShrink: 0, fontSize: "13px", display: "flex", alignItems: "center", gap: "4px"
            }}
          >
            <i className="ti ti-send" aria-hidden="true" style={{ fontSize: "15px" }} />
          </button>
        </div>
        <div style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginTop: "6px", textAlign: "center" }}>
          Enter to send · Shift+Enter for newline · Supports .txt .md .fdx files
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); border: 0; }
        textarea:focus { border-color: var(--color-border-primary) !important; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--color-border-secondary); border-radius: 2px; }
      `}</style>
    </div>
  );
}
