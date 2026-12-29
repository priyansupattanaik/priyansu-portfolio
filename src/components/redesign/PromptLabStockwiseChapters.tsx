export function PromptLabStockwiseChapters() {
  return (
    <>
      <section className="light-chapter compact-chapter" aria-labelledby="pl-title">
        <div className="container grid-12">
          <div className="project-header light-header">
            <h2 id="pl-title" className="project-title">
              Prompt LAB
            </h2>
            <p className="project-one-liner">
              Scans the open repository to flag vague coding prompts, estimate wasted tokens, and rewrite against real files and symbols.
            </p>
          </div>

          <div className="diff-grid">
            <div className="diff-pane">
              <div className="diff-label">Before — Quality 46 / 100 · Alignment 10% · 341 projected tokens</div>
              <pre className="code-block light-code">
                <code>{`Fix authentication.`}</code>
              </pre>
            </div>
            <div className="diff-pane">
              <div className="diff-label">After (sample_projects/fastapi_demo) — Quality 86 / 100 · Alignment 100% · 84 tokens (257 saved)</div>
              <pre className="code-block light-code">
                <code>{`Fix authentication in \`app/auth.py\`. Focus on \`app/auth.py\`. Relevant files: \`app/auth.py\`, \`app/main.py\`, \`app/__init__.py\`. Relevant functions: verify_user, create_token, decode_token, get_current_user. Preserve existing behavior outside the requested change. Do not change the database schema unless required. Modify only the code necessary to solve the issue. Explain all code changes briefly.`}</code>
              </pre>
            </div>
          </div>

          <div className="chapter-links" style={{ gridColumn: "1 / -1" }}>
            <a
              className="inline-link"
              href="https://github.com/priyansupattanaik/promptLAB"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub repository
            </a>
          </div>
        </div>
      </section>

      <section className="light-chapter compact-chapter border-top-rule" aria-labelledby="sw-title">
        <div className="container grid-12">
          <div className="sw-left">
            <h2 id="sw-title" className="project-title">
              Stockwise
            </h2>
            <p className="project-one-liner" style={{ marginTop: "16px" }}>
              Stock analysis platform where every AI claim cites a figure computed in a tested TypeScript analytics package.
            </p>
            <p className="exhibit-claim-body" style={{ marginTop: "16px" }}>
              All risk metrics and drawdown numbers come from @stockwise/analytics (15 Vitest unit tests passing) with SourceCitation metadata and zero buy or sell directives.
            </p>
            <div className="chapter-links">
              <a
                className="inline-link"
                href="https://github.com/priyansupattanaik/stockwise"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub repository
              </a>
            </div>
          </div>

          <div className="sw-right">
            <div className="diff-label">Computed figures beside AI explanation (@stockwise/analytics/src/risk.ts)</div>
            <dl className="metric-table">
              <div className="metric-row">
                <dt>calculateSharpeRatio(returns, 0.04)</dt>
                <dd>6.15</dd>
              </div>
              <div className="metric-row">
                <dt>calculateBeta(returns, bench)</dt>
                <dd>1.39</dd>
              </div>
              <div className="metric-row">
                <dt>calculateHistoricalVaR(returns, 0.95)</dt>
                <dd>1.50%</dd>
              </div>
              <div className="metric-row">
                <dt>calculateMaxDrawdown([100, 120, 90, 110, 80, 130])</dt>
                <dd>33.33% (peak 1 → trough 4)</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
