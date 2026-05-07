"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { applicationsService } from "@/services/applications.service";
import { extractError } from "@/services/client";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from "lucide-react";
import type { Application, ApplicationStatus } from "@/types/api";

const seed: Application[] = [
  { id: 1, user_id: 7, status: "PENDING" },
  { id: 2, user_id: 9, status: "PENDING" },
  { id: 3, user_id: 11, status: "APPROVED" },
];

const statusVariant = (s: ApplicationStatus) =>
  s === "APPROVED" ? "success" : s === "REJECTED" ? "destructive" : "warning";

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<Application[]>(seed);
  const approve = useMutation({
    mutationFn: (id: number) => applicationsService.approve(id),
    onSuccess: (a) => { setApps((p) => p.map((x) => x.id === a.id ? a : x)); toast.success(`Approved #${a.id}`); },
    onError: (e) => toast.error(extractError(e)),
  });
  const reject = useMutation({
    mutationFn: (id: number) => applicationsService.reject(id),
    onSuccess: (a) => { setApps((p) => p.map((x) => x.id === a.id ? a : x)); toast.success(`Rejected #${a.id}`); },
    onError: (e) => toast.error(extractError(e)),
  });

  return (
    <div>
      <PageHeader title="Applications" description="Approve or reject pending admission applications" />
      <Card className="overflow-hidden">
        <Table>
          <THead><TR><TH>ID</TH><TH>Applicant</TH><TH>Status</TH><TH className="text-right">Actions</TH></TR></THead>
          <TBody>
            {apps.map((a) => (
              <TR key={a.id}>
                <TD className="text-muted-foreground">#{a.id}</TD>
                <TD>User #{a.user_id}</TD>
                <TD><Badge variant={statusVariant(a.status) as any}>{a.status}</Badge></TD>
                <TD className="text-right">
                  <div className="inline-flex gap-2">
                    <Button size="sm" variant="outline" disabled={a.status !== "PENDING" || approve.isPending}
                      onClick={() => approve.mutate(a.id)}>
                      {approve.isPending && approve.variables === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                      <span className="ml-1">Approve</span>
                    </Button>
                    <Button size="sm" variant="destructive" disabled={a.status !== "PENDING" || reject.isPending}
                      onClick={() => reject.mutate(a.id)}>
                      {reject.isPending && reject.variables === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3 w-3" />}
                      <span className="ml-1">Reject</span>
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
