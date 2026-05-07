"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

// Backend doesn't expose a teacher-grades list endpoint; show recent locally created entries placeholder.
const stub = [
  { id: 12, student_id: 1, subject: "Algorithms", grade: "A" },
  { id: 11, student_id: 4, subject: "Calculus", grade: "B+" },
];

export default function ManageGradesPage() {
  return (
    <div>
      <PageHeader
        title="Manage grades"
        description="Review grades you've assigned"
        actions={<Button asChild><Link href="/grades/new">New grade</Link></Button>}
      />
      <Card>
        <CardHeader>
          <CardTitle>Recent</CardTitle>
          <CardDescription>The API does not expose a teacher list endpoint yet — showing local samples.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead><TR><TH>ID</TH><TH>Student</TH><TH>Subject</TH><TH>Grade</TH></TR></THead>
            <TBody>
              {stub.map((g) => (
                <TR key={g.id}>
                  <TD className="text-muted-foreground">#{g.id}</TD>
                  <TD>Student #{g.student_id}</TD>
                  <TD>{g.subject}</TD>
                  <TD><Badge variant="success">{g.grade}</Badge></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
