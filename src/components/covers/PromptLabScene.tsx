"use client";

export function PromptLabScene() {
  return (
    <div className="ws ws-prompt" aria-hidden="true">
      <div className="ws-head">
        <span className="ws-eyebrow">PROMPT LAB · VS CODE</span>
        <span className="ws-provider-rail">Groq → NVIDIA → OpenRouter</span>
      </div>

      <div className="ws-prompt-stack">
        {/* Incoming vague prompt */}
        <div className="ws-p-vague">
          <div className="ws-p-meta">
            <span className="ws-warn-pill">VAGUE · ~1,420 WASTED TOKENS</span>
          </div>
          <p className="ws-p-text">&ldquo;fix the auth bug&rdquo;</p>
        </div>

        {/* AST / Symbol Graph */}
        <div className="ws-ast-rail">
          <div className="ws-ast-files">
            <span>auth.ts</span>
            <span>session.ts</span>
            <span>middleware.ts</span>
          </div>
          <svg className="ws-ast-lines" viewBox="0 0 280 22" fill="none">
            <path className="ws-ast-vec" d="M 46 0 V 10 H 140 V 22" />
            <path className="ws-ast-vec" d="M 140 0 V 22" />
            <path className="ws-ast-vec" d="M 234 0 V 10 H 140 V 22" />
          </svg>
          <div className="ws-ast-symbols">
            <span className="ws-sym-chip">verifySession()</span>
            <span className="ws-sym-chip">refreshToken</span>
          </div>
        </div>

        {/* Grounded rewritten prompt */}
        <div className="ws-p-grounded">
          <div className="ws-p-meta">
            <span className="ws-mint-pill">-68% TOKENS · GROUNDED</span>
          </div>
          <p className="ws-p-code">
            In <code>auth.ts</code>, update <code>verifySession()</code> to reject expired <code>refreshToken</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
