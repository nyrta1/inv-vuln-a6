"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { Clock } from "lucide-react";

export default function ApplicationStatusPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Application status" description="Track your admission progress" />
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Most recent application</CardTitle>
            <CardDescription>Awaiting administrator review</CardDescription>
          </div>
          <Badge variant="warning"><Clock className="mr-1 h-3 w-3" />PENDING</Badge>
        </CardHeader>
        <CardContent>
          <ol className="relative ml-3 border-l border-border space-y-6">
            {[
              { label: "Submitted", desc: "Your application was received", done: true },
              { label: "Under review", desc: "An administrator is reviewing", done: true },
              { label: "Decision", desc: "Final decision will appear here", done: false },
            ].map((s) => (
              <li key={s.label} className="ml-6">
                <span className={`absolute -left-[7px] flex h-3.5 w-3.5 items-center justify-center rounded-full ${s.done ? "bg-primary" : "bg-muted border"}`} />
                <h4 className="font-medium">{s.label}</h4>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
