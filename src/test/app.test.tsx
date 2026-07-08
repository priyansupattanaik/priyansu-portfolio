import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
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

  it("renders the home route with primary recruiter actions", async () => {
    renderApp();

    expect(await screen.findByRole("heading", { name: /priyansu/i }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/full stack developer/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view work/i })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", "/resume/Priyansu.pdf");
  });

  it("renders the not found route for unknown paths", async () => {
    window.history.pushState({}, "", "/missing-route");

    renderApp();

    expect(await screen.findByRole("heading", { name: "404" })).toBeInTheDocument();
    expect(screen.getByText("No page exists at /missing-route")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /return to home/i })).toHaveAttribute("href", "/");
  });
});

