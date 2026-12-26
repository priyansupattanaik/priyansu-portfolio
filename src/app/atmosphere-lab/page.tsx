import { notFound } from "next/navigation";
import { AtmosphereLab } from "./AtmosphereLab";

export const dynamic = "force-dynamic";

export default function AtmosphereLabPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <AtmosphereLab />;
}
