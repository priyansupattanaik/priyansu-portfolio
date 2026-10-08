export function stampLines() {
  type Item = { el: HTMLElement; kind: "rail" | "top" | "bot"; top: number };
  const items: Item[] = [];
  document.querySelectorAll<HTMLElement>(".rail").forEach((el) => {
    items.push({ el, kind: "rail", top: el.getBoundingClientRect().top });
  });
  document.querySelectorAll<HTMLElement>(".screen-line-top").forEach((el) => {
    items.push({ el, kind: "top", top: el.getBoundingClientRect().top });
  });
  document.querySelectorAll<HTMLElement>(".screen-line-bottom").forEach((el) => {
    items.push({ el, kind: "bot", top: el.getBoundingClientRect().bottom });
  });
  items.sort((a, b) => a.top - b.top);
  items.forEach((item, index) => {
    const delay = `${index * 40}ms`;
    if (item.kind === "rail") item.el.style.setProperty("--rail-i", delay);
    if (item.kind === "top") item.el.style.setProperty("--top-i", delay);
    if (item.kind === "bot") item.el.style.setProperty("--bot-i", delay);
  });
}
