import type { OccasionId, Season } from "./atmosphere";

const TAU = Math.PI * 2;
function random(i: number, salt: number) {
  const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function glint(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.15, y - r * 0.15, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.15, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.15, y + r * 0.15, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.15, y - r * 0.15, x, y - r);
  ctx.fill();
}

export function drawSeasonAccent(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, season: Season) {
  if (season === "winter") return;
  if (season === "summer") {
    const y = h * 0.77;
    const shimmer = ctx.createLinearGradient(0, y, w, y);
    shimmer.addColorStop(0, "rgba(168,220,255,0)");
    shimmer.addColorStop(0.7, `rgba(244,213,141,${0.13 + Math.sin(t * 0.7) * 0.035})`);
    shimmer.addColorStop(1, "rgba(168,220,255,0)");
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, y, w, 1.5);
  }
  const count = season === "spring" ? 28 : season === "autumn" ? 24 : 38;
  for (let i = 0; i < count; i++) {
    const x = ((random(i, 41) + t * (0.009 + random(i, 42) * 0.012)) % 1.1) * w - w * 0.05;
    const y = ((random(i, 43) + t * (season === "summer" ? -0.008 : 0.022)) % 1 + 1) % 1 * h;
    const angle = t * 0.35 + random(i, 44) * TAU;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (season === "spring") {
      ctx.fillStyle = i % 2 ? "rgba(168,220,255,0.38)" : "rgba(159,240,210,0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.5 + random(i, 45) * 2.5, 1.1, 0, 0, TAU);
      ctx.fill();
    } else if (season === "autumn") {
      ctx.fillStyle = i % 2 ? "rgba(217,130,69,0.42)" : "rgba(201,106,50,0.38)";
      ctx.scale(1, 0.35 + Math.abs(Math.cos(angle)) * 0.65);
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(-1, -2.7);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 2.4);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(244,213,141,0.4)";
      ctx.beginPath();
      ctx.arc(0, 0, 0.8 + random(i, 45) * 1.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawOccasionAccent(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, id: OccasionId | null) {
  if (!id || id === "republic-day" || id === "independence-day") return;
  ctx.save();
  if (id === "new-year") {
    const cycle = Math.floor(t / 3.2);
    const age = (t % 3.2) / 1.65;
    if (age < 1) {
      for (let burst = 0; burst < (cycle % 2 ? 2 : 1); burst++) {
        const x = w * (0.56 + random(cycle + burst, 53) * 0.35);
        const y = h * (0.09 + random(cycle + burst, 54) * 0.3);
        const radius = Math.min(w, h) * 0.14 * (1 - Math.pow(1 - age, 3));
        ctx.globalAlpha = Math.min(0.55, Math.sin(age * Math.PI) * 0.65);
        for (let j = 0; j < 32; j++) {
          const a = j / 32 * TAU;
          const r = radius * (0.75 + random(j, 55) * 0.25);
          ctx.strokeStyle = ["#f4d58d", "#a8dcff", "#2f4bff"][j % 3];
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          ctx.stroke();
        }
      }
    }
  } else if (id === "eid" || id === "christmas") {
    ctx.fillStyle = "rgba(226,240,255,0.65)";
    if (id === "eid") {
      const x = w * 0.84, y = h * 0.18, r = Math.min(w, h) * 0.045;
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, true);
      ctx.quadraticCurveTo(x + r * 0.65, y, x, y - r);
      ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      ctx.globalAlpha = 0.4 + 0.25 * Math.sin(t * 0.8 + i);
      glint(ctx, w * (0.45 + random(i, 56) * 0.5), h * (0.03 + random(i, 57) * 0.32), 2 + random(i, 58) * 2);
    }
  } else if (id === "halloween") {
    ctx.fillStyle = "rgba(13,24,46,0.15)";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const x = w * (0.5 + Math.sin(t * 0.12 + i * 2) * 0.25);
      const y = h * (0.68 + i * 0.12);
      const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.35);
      g.addColorStop(0, "rgba(84,100,128,0.14)");
      g.addColorStop(1, "rgba(84,100,128,0)");
      ctx.save();
      ctx.translate(0, y);
      ctx.scale(1, 0.13);
      ctx.translate(0, -y);
      ctx.fillStyle = g;
      ctx.fillRect(0, y - w * 0.35, w, w * 0.7);
      ctx.restore();
    }
  } else {
    const count = id === "diwali" ? 32 : id === "holi" ? 30 : 23;
    const colors = id === "holi" ? ["#2f4bff", "#9ff0d2", "#f4c453", "#d97786"]
      : id === "diwali" ? ["#f6c453", "#e89c31"] : ["#e0533c", "#f4c86a"];
    for (let i = 0; i < count; i++) {
      const p = (random(i, 60) + t * (0.025 + random(i, 61) * 0.025)) % 1;
      const x = w * (random(i, 62) + Math.sin(t * 0.5 + i) * 0.015);
      const y = h * (1 - p);
      ctx.globalAlpha = Math.sin(p * Math.PI) * (id === "holi" ? 0.26 : 0.45);
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(x, y, 1.3 + random(i, 63) * (id === "holi" ? 4 : 2), 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawFrostRim(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, melt: number) {
  const height = (5 + Math.sin(t * 0.4) * 0.4) * (1 - melt * 0.65);
  ctx.save();
  const g = ctx.createLinearGradient(0, h - height, 0, h);
  g.addColorStop(0, `rgba(226,240,255,${0.85 - melt * 0.48})`);
  g.addColorStop(1, `rgba(168,220,255,${0.62 - melt * 0.35})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 4; x += 4) {
    ctx.lineTo(x, h - height - Math.sin(x * 0.035) * height * 0.24 - Math.sin(x * 0.013) * height * 0.15);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  if (melt < 0.25) {
    ctx.fillStyle = "rgba(247,249,252,0.75)";
    for (let i = 0; i < 18; i++) glint(ctx, random(i, 70) * w, h - height * 0.65, 1.2);
  } else {
    for (let i = 0; i < 12; i++) {
      const p = (t * (0.18 + random(i, 71) * 0.12) + random(i, 72)) % 1;
      const x = random(i, 73) * w;
      ctx.fillStyle = `rgba(168,220,255,${0.45 * melt})`;
      ctx.strokeStyle = `rgba(226,240,255,${0.4 * melt})`;
      if (p < 0.78) {
        const fall = Math.max(0, (p - 0.28) / 0.5);
        const y = h + fall * fall * 28;
        ctx.beginPath();
        ctx.ellipse(x, y, 0.7 + (1 - fall) * 0.4, 1 + p * 1.5, 0, 0, TAU);
        ctx.fill();
      } else {
        const r = (p - 0.78) * 16;
        ctx.beginPath();
        ctx.ellipse(x, h + 28, r + 0.5, r * 0.22 + 0.2, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
