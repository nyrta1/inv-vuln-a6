"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { gradesService } from "@/services/grades.service";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function MyGradesPage() {
  const [page, setPage] = useState(0);
  const limit = 10;
  const { data, isLoading } = useQuery({
    queryKey: ["grades", "me", page],
    queryFn: () => gradesService.myGrades(page * limit, limit),
  });
  return (
    <div>
      <PageHeader title="My grades" description="All grades assigned to you" />
      <Card className="overflow-hidden">
        <Table>
          <THead><TR><TH>ID</TH><TH>Subject</TH><TH>Grade</TH><TH>Teacher</TH></TR></THead>
          <TBody>
            {isLoading && Array.from({ length: 5 }).map((_, i) => (
              <TR key={i}><TD colSpan={4}><Skeleton className="h-6 w-full" /></TD></TR>
            ))}
            {!isLoading && data?.length === 0 && <TR><TD colSpan={4} className="text-center text-muted-foreground">No grades yet</TD></TR>}
            {data?.map((g) => (
              <TR key={g.id}>
                <TD className="text-muted-foreground">#{g.id}</TD>
                <TD className="font-medium">{g.subject}</TD>
                <TD><Badge variant="success">{g.grade}</Badge></TD>
                <TD className="text-muted-foreground">Teacher #{g.teacher_id}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <div className="flex items-center justify-between border-t p-3">
          <p className="text-xs text-muted-foreground">Page {page + 1}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={(data?.length ?? 0) < limit} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
