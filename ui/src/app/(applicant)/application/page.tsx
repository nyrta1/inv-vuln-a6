"use client";
import { useMutation } from "@tanstack/react-query";
import { applicationsService } from "@/services/applications.service";
import { extractError } from "@/services/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { FileText, Loader2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ApplicationPage() {
  const router = useRouter();
  const submit = useMutation({
    mutationFn: () => applicationsService.create(),
    onSuccess: () => { toast.success("Application submitted"); router.push("/application-status"); },
    onError: (e) => toast.error(extractError(e)),
  });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Submit your application" description="Send your admission application for review" />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div>
            <div>
              <CardTitle>Admission Application</CardTitle>
              <CardDescription>One application per applicant. Status updates after submission.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <ul className="space-y-3 text-sm">
            {["Account verified","Profile information available","Ready for admin review"].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" />{t}</li>
            ))}
          </ul>
          <Button size="lg" onClick={() => submit.mutate()} disabled={submit.isPending}>
            {submit.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit application
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
