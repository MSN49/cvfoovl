import { useMemo } from "react";
import { buildCvHtml } from "@/lib/cv-html";
import type { CvData } from "@/lib/cv-types";
import { cn } from "@/lib/utils";

export function CvPreview({
  data,
  template,
  className,
}: {
  data: CvData;
  template: string;
  className?: string;
}) {
  const html = useMemo(() => buildCvHtml(data, template), [data, template]);
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-white shadow-soft", className)}>
      <iframe
        title="Pratinjau CV"
        srcDoc={html}
        className="h-full w-full border-0"
        style={{ aspectRatio: "210 / 297" }}
      />
    </div>
  );
}
