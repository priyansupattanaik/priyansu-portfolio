import { spawn } from "node:child_process";
import fs from "node:fs";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9222;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const edge = spawn(EDGE_PATH, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${process.env.TEMP}\\edge-cdp-${Date.now()}`,
    "about:blank",
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 20; i++) {
      await sleep(300);
      try {
        const res = await fetch(`http://localhost:${PORT}/json/list`);
        const json = await res.json();
        if (json.length > 0 && json[0].webSocketDebuggerUrl) {
          wsUrl = json[0].webSocketDebuggerUrl;
          break;
        }
      } catch (e) {}
    }

    if (!wsUrl) {
      console.error("Failed to connect to Edge CDP");
      return;
    }

    console.log("Connected to Edge:", wsUrl);
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve) => (ws.onopen = resolve));

    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const currentId = id++;
        const handler = (evt) => {
          const msg = JSON.parse(evt.data);
          if (msg.id === currentId) {
            ws.removeEventListener("message", handler);
            if (msg.error) reject(msg.error);
            else resolve(msg.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id: currentId, method, params }));
      });
    }

    await send("Page.enable");
    await send("DOM.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000/ ...");
    await send("Page.navigate", { url: "http://localhost:3000/" });
    await sleep(2000);

    // Scroll to connect
    await send("Runtime.evaluate", {
      expression: `document.getElementById("connect").scrollIntoView({ behavior: "instant", block: "center" })`,
    });
    await sleep(500);

    const socials = ["linkedin", "github", "x", "wellfound", "medium", "email"];

    for (const socialId of socials) {
      console.log(`Testing card: ${socialId}`);
      // Find row bounding box
      const pos = await send("Runtime.evaluate", {
        expression: `(() => {
          const el = document.querySelector('[data-row="${socialId}"]');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        })()`,
        returnByValue: true,
      });

      if (!pos.value) {
        console.warn(`Row for ${socialId} not found`);
        continue;
      }

      // Move mouse to row
      await send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: pos.value.x,
        y: pos.value.y,
      });

      // Wait for card to appear
      await sleep(600);

      // Get card bounding box
      const cardBox = await send("Runtime.evaluate", {
        expression: `(() => {
          const el = document.querySelector('[data-hover-card="${socialId}"]');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left, y: r.top, width: r.width, height: r.height };
        })()`,
        returnByValue: true,
      });

      console.log(`Card box for ${socialId}:`, cardBox.value);

      if (cardBox.value && cardBox.value.width > 0 && cardBox.value.height > 0) {
        const shot = await send("Page.captureScreenshot", {
          clip: {
            x: Math.max(0, cardBox.value.x - 10),
            y: Math.max(0, cardBox.value.y - 10),
            width: cardBox.value.width + 20,
            height: cardBox.value.height + 20,
            scale: 1,
          },
        });

        fs.mkdirSync("docs/screenshots", { recursive: true });
        fs.writeFileSync(
          `docs/screenshots/test-${socialId}-card.png`,
          Buffer.from(shot.data, "base64")
        );
        console.log(`Saved docs/screenshots/test-${socialId}-card.png`);
      }

      // Move mouse away
      await send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 10,
        y: 10,
      });
      await sleep(400);
    }

    ws.close();
  } finally {
    edge.kill();
  }
}

main().catch(console.error);
