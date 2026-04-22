"use client";

import type { ScreenReaderResult } from "@/lib/accessibility-types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

export function ScreenReaderSimulator({
  result
}: {
  result: ScreenReaderResult;
}): React.ReactElement {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Screen Reader Simulator</CardTitle>
        <CardDescription>
          Simulated announcements and keyboard focus order for this DOM snapshot.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            Announced Output
          </h4>
          <div className="rounded-lg border border-[#2d394c] bg-[#111925] p-3">
            {result.transcript.length === 0 ? (
              <p className="text-sm text-[#9ba7b4]">No actionable announcements were found.</p>
            ) : (
              <div className="space-y-2 text-sm text-[#dce7f5]">
                {result.transcript.slice(0, 20).map((line, index) => (
                  <p className="font-mono-ui" key={`${line}-${index}`}>
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            Keyboard Tab Sequence
          </h4>
          <div className="rounded-lg border border-[#2d394c] bg-[#111925] p-3">
            {result.focusOrder.length === 0 ? (
              <p className="text-sm text-[#9ba7b4]">No focusable controls detected.</p>
            ) : (
              <div className="space-y-1 text-sm text-[#dce7f5]">
                {result.focusOrder.slice(0, 20).map((item, index) => (
                  <p className="font-mono-ui" key={`${item}-${index}`}>
                    {item}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            Landmarks
          </h4>
          <div className="rounded-lg border border-[#2d394c] bg-[#111925] p-3">
            {result.landmarks.length === 0 ? (
              <p className="text-sm text-[#9ba7b4]">No landmark roles found.</p>
            ) : (
              <p className="text-sm text-[#dce7f5]">{result.landmarks.join(" • ")}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
