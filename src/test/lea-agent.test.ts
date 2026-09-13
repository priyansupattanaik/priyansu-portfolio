import { describe, expect, it } from "vitest";
import LeaAgent from "../utils/lea-agent";
import { handleChatRequest } from "../../netlify/functions/chat/chat.js";

describe("LeaAgent Autonomous Portfolio Agent", () => {
  it("processes project queries with detailed technical breakdown and actions", () => {
    const response = LeaAgent.processQuery("What projects has Priyansu built?");
    expect(response.content).toContain("Career Copilot");
    expect(response.content).toContain("Vision Guard AI");
    expect(response.actions).toBeDefined();
    expect(response.actions?.some((a) => a.type === "navigate" && a.payload === "projects")).toBe(true);
  });

  it("handles deep-dive for Career Copilot with live demo and github links", () => {
    const response = LeaAgent.processQuery("Tell me about Career Copilot");
    expect(response.content).toContain("CrewAI");
    expect(response.content).toContain("FastAPI");
    expect(response.actions?.some((a) => a.payload === "https://careercopilotai.vercel.app/")).toBe(true);
    expect(response.actions?.some((a) => a.payload === "https://github.com/priyansupattanaik/career-copilot")).toBe(true);
  });

  it("handles deep-dive for Vision Guard AI and CCTV Video RAG", () => {
    const response = LeaAgent.processQuery("Explain Vision Guard AI");
    expect(response.content).toContain("Video RAG");
    expect(response.content).toContain("YOLO");
    expect(response.content).toContain("Qwen2.5-VL");
    expect(response.actions?.some((a) => a.payload === "https://github.com/priyansupattanaik/visionguard-VideoRAG")).toBe(true);
  });

  it("handles resume request with PDF action", () => {
    const response = LeaAgent.processQuery("Can I see your resume?");
    expect(response.actions?.some((a) => a.type === "resume" && a.payload === "/resume/Priyansu.pdf")).toBe(true);
  });

  it("handles contact request with email and LinkedIn actions", () => {
    const response = LeaAgent.processQuery("How can I hire or contact Priyansu?");
    expect(response.content).toContain("priyansupattanaikwork@gmail.com");
    expect(response.actions?.some((a) => a.type === "email")).toBe(true);
    expect(response.actions?.some((a) => a.type === "link" && a.payload?.includes("linkedin"))).toBe(true);
  });

  it("handles theme and palette agent commands", () => {
    const darkRes = LeaAgent.processQuery("Switch to dark mode");
    expect(darkRes.actions?.some((a) => a.type === "theme" && a.payload === "dark")).toBe(true);

    const emeraldRes = LeaAgent.processQuery("Change palette to cyber emerald");
    expect(emeraldRes.actions?.some((a) => a.type === "palette" && a.payload === "cyber-emerald")).toBe(true);
  });

  it("handles work experience at Indoplus", () => {
    const response = LeaAgent.processQuery("What was your role at Indoplus?");
    expect(response.content).toContain("Indoplus");
    expect(response.content).toContain("HRMS");
    expect(response.content).toContain("MyJob");
    expect(response.content).toContain("AWS");
  });

  it("handles education at CDAC Mumbai and Trident", () => {
    const response = LeaAgent.processQuery("Where did you study?");
    expect(response.content).toContain("CDAC Mumbai");
    expect(response.content).toContain("PGCP-AI");
  });

  it("serverless endpoint returns 200 with lea-agent-server when no cloud keys are configured", async () => {
    const req = new Request("http://localhost/.netlify/functions/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Tell me about your projects" }],
      }),
    });

    const res = await handleChatRequest(req, {
      getEnv: () => "", // no keys configured
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("X-AI-Provider")).toBe("lea-agent-server");
    const json = await res.json();
    expect(json.choices[0].message.content).toContain("Career Copilot");
    expect(json.tool_calls).toBeDefined();
    expect(json.tool_calls.some((t: { tool: string }) => t.tool === "search_portfolio")).toBe(true);
  });

  it("handles live browsing tool execution for web URLs", () => {
    const response = LeaAgent.processQuery("Browse https://careercopilotai.vercel.app/ and tell me what is there");
    expect(response.content).toContain("browse_web");
    expect(response.toolCalls).toBeDefined();
    expect(response.toolCalls?.some((t) => t.tool === "browse_web" && t.status === "success")).toBe(true);
    expect(response.actions?.some((a) => a.type === "link" && a.payload === "https://careercopilotai.vercel.app/")).toBe(true);
  });

  it("emits toolCalls for navigation and theme changes", () => {
    const navRes = LeaAgent.processQuery("Jump to projects section");
    expect(navRes.toolCalls?.some((t) => t.tool === "navigate_ui")).toBe(true);

    const themeRes = LeaAgent.processQuery("Switch color palette to cosmic amber");
    expect(themeRes.toolCalls?.some((t) => t.tool === "change_theme_or_palette")).toBe(true);
  });
});
