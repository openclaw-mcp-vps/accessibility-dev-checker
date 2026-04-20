import { Headphones, Keyboard, Volume2 } from "lucide-react";
import { AccessibilityAnalysisResult } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ScreenReaderSimulatorProps {
  result: AccessibilityAnalysisResult;
}

export const ScreenReaderSimulator = ({ result }: ScreenReaderSimulatorProps) => {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="h-5 w-5 text-cyan-300" />
            Simulated Screen Reader Output
          </CardTitle>
          <CardDescription>
            Approximate announcement order for landmarks and interactive controls.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2">
            {result.announcements.slice(0, 20).map((line) => (
              <li key={line.id} className="rounded-md border border-slate-800 bg-[#0d1626] p-3">
                <p className="flex items-start gap-2 text-sm text-slate-100">
                  <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  {line.text}
                </p>
                <p className="mt-1 text-xs text-slate-400">{line.reason}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-cyan-300" />
            Keyboard Navigation Path
          </CardTitle>
          <CardDescription>
            Expected Tab order for discovered focusable controls in your current markup.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result.keyboardPath.length === 0 ? (
            <p className="text-sm text-slate-400">No keyboard steps found yet. Add interactive controls to map focus flow.</p>
          ) : (
            <ol className="space-y-2">
              {result.keyboardPath.slice(0, 20).map((step) => (
                <li key={step.id} className="rounded-md border border-slate-800 bg-[#0d1626] p-3 text-sm text-slate-200">
                  <span className="text-cyan-300">{step.key}</span>: {step.from}
                  {" -> "}
                  {step.to}
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </section>
  );
};
