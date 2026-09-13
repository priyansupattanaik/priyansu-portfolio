import { render, screen, cleanup } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it } from "vitest";
import App from "../App";
import { ThemeProvider } from "../components/theme-provider";

const renderApp = () =>
  render(
    <ThemeProvider defaultTheme="dark" storageKey="portfolio-test-theme">
      <App />
    </ThemeProvider>
  );

describe("portfolio routing", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, "", "/");
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the home route with primary recruiter actions", async () => {
    renderApp();

    expect(await screen.findByRole("heading", { name: /priyansu/i }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view work/i })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", "/resume/Priyansu.pdf");
  });

  it("renders the not found route for unknown paths", async () => {
    window.history.pushState({}, "", "/missing-route");

    renderApp();

    expect(await screen.findByRole("heading", { name: "404" }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/oops! page not found/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /return to home/i })).toHaveAttribute("href", "/");
  });
});

