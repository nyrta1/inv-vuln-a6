"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity } from "lucide-react";

const events = [
  { t: "2m ago", who: "admin@school.edu", what: "Approved application #1" },
  { t: "10m ago", who: "teacher@school.edu", what: "Created grade A for student #1" },
  { t: "1h ago", who: "system", what: "User registered: applicant@example.com" },
  { t: "3h ago", who: "admin@school.edu", what: "Rejected application #4" },
];

export default function AuditPage() {
  return (
    <div>
      <PageHeader title="Audit overview" description="Recent system events" />
      <Card>
        <CardHeader><CardTitle>Activity log</CardTitle><CardDescription>Demonstration data — wire up to backend audit endpoint when available.</CardDescription></CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {events.map((e, i) => (
              <li key={i} className="flex gap-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Activity className="h-4 w-4" /></div>
                <div className="flex-1">
                  <p className="text-sm"><span className="font-medium">{e.who}</span> — {e.what}</p>
                  <p className="text-xs text-muted-foreground">{e.t}</p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
