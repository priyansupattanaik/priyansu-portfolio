import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { WebGLSpectrogram } from "./WebGLSpectrogram";

const films: Record<string, { title: string; detail: string; scene: ReactNode | ((active: boolean) => ReactNode) }> = {
  "composio-research-agent": {
    title: "Integration research",
    detail: "Recorded findings",
    scene: (
      <div className="film-grid research-grid">
        <div className="film-card research-sources film-sidebar">
          <p className="film-label">Research artifacts</p>
          <div className="film-file"><span>01</span><code>data/raw/</code></div>
          <div className="film-file" data-beat="1"><span>02</span><code>first_pass.json</code></div>
          <div className="film-file" data-beat="2"><span>03</span><code>verified.json</code></div>
          <div className="film-code-footer">Search · Extract · Verify</div>
        </div>
        <div className="film-card research-record">
          <div className="film-card-heading">
            <div><p className="film-label">CRM and Sales</p><strong>Salesforce</strong></div>
            <span className="film-chip" data-beat="3">Build today</span>
          </div>
          <dl className="film-fields">
            <div data-beat="1"><dt>API</dt><dd>REST</dd></div>
            <div data-beat="2"><dt>Authentication</dt><dd>OAuth2 · Self-serve</dd></div>
            <div data-beat="2"><dt>MCP</dt><dd>Listed</dd></div>
          </dl>
          <div className="film-callout" data-beat="3"><span>Evidence</span><code>developer.salesforce.com</code></div>
        </div>
      </div>
    ),
  },
  "pdf-qa": {
    title: "Document Q&A",
    detail: "Citation example",
    scene: (
      <div className="film-grid pdf-grid">
        <div className="film-card pdf-paper film-sidebar">
          <p className="film-label">Example PDF · page 1</p>
          <strong>Document indexing</strong>
          <div className="pdf-rules" aria-hidden="true"><i /><i /></div>
          <p className="pdf-passage" data-beat="2">Chat is locked until a PDF is uploaded and indexed.</p>
          <div className="pdf-rules" aria-hidden="true"><i /><i /></div>
        </div>
        <div className="pdf-conversation">
          <p className="film-label">Example question</p>
          <div className="pdf-question" data-beat="1">When can I start a chat?</div>
          <div className="film-card pdf-answer" data-beat="3">
            <span className="film-label">Answer</span>
            <p>After you upload and index a PDF.</p>
            <span className="film-chip pdf-citation">[Page 1]</span>
          </div>
        </div>
      </div>
    ),
  },
  "hr-attrition-prediction": {
    title: "Attrition model",
    detail: "Training workflow",
    scene: (
      <div className="film-grid attrition-grid">
        <div className="film-card attrition-table film-sidebar">
          <p className="film-label">HR_Attrition.csv</p>
          <div className="film-file"><code>Department</code></div>
          <div className="film-file"><code>OverTime</code></div>
          <div className="film-file"><code>JobSatisfaction</code></div>
          <div className="film-file"><code>WorkLifeBalance</code></div>
          <div className="film-code-footer" data-beat="1">Clean · Impute · Encode</div>
        </div>
        <div className="attrition-model">
          <div className="film-card attrition-balance" data-beat="2">
            <p className="film-label">Training split</p>
            <strong>Balance classes with SMOTE</strong>
            <div className="attrition-classes"><span>Retention</span><span>Attrition</span></div>
          </div>
          <div className="film-card attrition-output" data-beat="3">
            <div><p className="film-label">Random forest</p><strong>Attrition probability</strong></div>
            <code>POST /predict</code>
          </div>
        </div>
      </div>
    ),
  },
  forestguard: {
    title: "Forest acoustics",
    detail: "Signal analysis",
    scene: (active) => (
      <div className="film-grid forest-grid">
        <div className="forest-signal">
          <div className="film-card-heading"><span>Mel spectrogram</span><code>128 mel bins</code></div>
          <div className="forest-plot">
            <div className="forest-waveform" data-beat="1" />
            <div className="forest-spectrum">
              <WebGLSpectrogram active={active} />
            </div>
          </div>
          <div className="forest-axis"><span>ESC-10 sample · nfrae</span><span>5 s</span></div>
        </div>
        <div className="forest-result">
          <div className="forest-upload" data-beat="1"><code>WAV</code><span>Audio input</span></div>
          <div className="film-card forest-classifier" data-beat="3">
            <p className="film-label">ForestGuard CNN</p>
            <strong>Output classes</strong>
            <div><span className="film-chip">Wildlife</span><span className="film-chip">Threat</span></div>
          </div>
        </div>
      </div>
    ),
  },
  repomind: {
    title: "Repository analysis",
    detail: "Local scan",
    scene: (
      <div className="film-grid repo-grid">
        <div className="repo-editor film-sidebar">
          <div className="repo-command"><span aria-hidden="true">›</span> POST /scan</div>
          <code className="repo-url">github.com/owner/repo</code>
          <div className="repo-log" data-beat="1"><span>→</span> Parse repository files</div>
          <div className="repo-log" data-beat="2"><span>→</span> Analyze dependencies</div>
          <div className="repo-log" data-beat="2"><span>→</span> Build local retrieval index</div>
        </div>
        <div className="repo-report film-card" data-beat="3">
          <p className="film-label">Markdown report</p>
          <div><span>#</span> Executive summary</div>
          <div><span>##</span> Technology stack</div>
          <div><span>##</span> Dependencies</div>
          <div><span>##</span> Architecture review</div>
        </div>
      </div>
    ),
  },
  stockwise: {
    title: "Risk and screener",
    detail: "Computed figures",
    scene: (
      <div className="film-grid">
        <div className="film-card film-sidebar">
          <p className="film-label">Risk package · TypeScript</p>
          <div className="film-file"><span>01</span><code>beta</code></div>
          <div className="film-file" data-beat="1"><span>02</span><code>Sharpe</code></div>
          <div className="film-file" data-beat="2"><span>03</span><code>VaR · Monte Carlo</code></div>
          <div className="film-code-footer">Tested figures only</div>
        </div>
        <div className="film-card">
          <div className="film-card-heading">
            <div><p className="film-label">Screener</p><strong>SEC filings + charts</strong></div>
            <span className="film-chip" data-beat="3">CSV export</span>
          </div>
          <dl className="film-fields">
            <div data-beat="1"><dt>Chart</dt><dd>Candlestick</dd></div>
            <div data-beat="2"><dt>Watchlists</dt><dd>Alerts · Backtest</dd></div>
          </dl>
          <div className="film-callout" data-beat="3"><span>AI answers</span><code>computed figures only</code></div>
        </div>
      </div>
    ),
  },
  "job-mapper": {
    title: "Job Mapper",
    detail: "Example search",
    scene: (
      <div className="film-grid mapper-grid">
        <div className="film-card mapper-search">
          <p className="film-label">Example query</p>
          <div className="mapper-query" data-beat="1">Python developer in Mumbai within 10 km</div>
          <div className="mapper-filters" data-beat="2">
            <span className="film-chip">Python</span><span className="film-chip">Mumbai</span><span className="film-chip">10 km</span>
          </div>
        </div>
        <div className="mapper-area" data-beat="3">
          <div className="mapper-radius" /><span className="mapper-point" />
          <div className="mapper-caption"><strong>Mumbai</strong><span>Search radius · 10 km</span></div>
        </div>
      </div>
    ),
  },
};

export function ProjectWorkflow({
  project,
  steps,
  active = true,
}: {
  project: Project;
  steps: readonly string[];
  active?: boolean;
}) {
  const film = films[project.slug];

  return (
    <figure className="workflow-preview" data-film={project.slug} data-playing={active}>
      {film ? (
        <div className="film-canvas" aria-hidden="true">
          <div className="film-heading">
            <strong>{film.title}</strong>
            <span>{film.detail}</span>
          </div>
          {typeof film.scene === "function" ? film.scene(active) : film.scene}
        </div>
      ) : null}
      <figcaption>
        <ol className="project-workflow" role="list" aria-label="Project workflow">
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </figcaption>
    </figure>
  );
}
