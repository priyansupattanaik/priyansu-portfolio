import { marks } from "@/lib/marks";
import { Envelope } from "./glyphs";

export function Brand({ id }: { id: string }) {
  if (id === "mail" || id === "email") return <Envelope />;
  const mark = marks[id];
  if (!mark) return null;
  return <svg className="brand" viewBox={mark.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark.body }} />;
}
