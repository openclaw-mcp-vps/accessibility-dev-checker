"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ScreenReaderSimulator({ announcements }: { announcements: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Screen reader output simulation</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-[24rem] space-y-2 overflow-auto rounded-md border border-[#2b3542] bg-[#0d1117] p-3 text-sm">
          {announcements.length === 0 && <p className="text-[#9da7b3]">No focusable elements announced.</p>}
          {announcements.map((line, idx) => (
            <p key={`${line}-${idx}`} className="border-b border-[#1f2833] py-1 last:border-0">
              {line}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
