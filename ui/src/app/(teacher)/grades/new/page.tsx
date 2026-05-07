"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { gradesService } from "@/services/grades.service";
import { extractError } from "@/services/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { Loader2 } from "lucide-react";

const schema = z.object({
  student_id: z.coerce.number().int().min(1),
  subject: z.string().min(1).max(100),
  grade: z.string().min(1).max(50),
});
type Form = z.infer<typeof schema>;

export default function CreateGradePage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });
  const create = useMutation({
    mutationFn: (d: Form) => gradesService.create(d),
    onSuccess: () => { toast.success("Grade assigned"); reset(); },
    onError: (e) => toast.error(extractError(e)),
  });
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Assign new grade" description="Create a grade record for a student" />
      <Card>
        <CardHeader>
          <CardTitle>Grade details</CardTitle>
          <CardDescription>All fields are required</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student_id">Student ID</Label>
              <Input id="student_id" type="number" placeholder="1" {...register("student_id")} />
              {errors.student_id && <p className="text-xs text-destructive">{errors.student_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" placeholder="Algorithms" {...register("subject")} />
              {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Input id="grade" placeholder="A" {...register("grade")} />
              {errors.grade && <p className="text-xs text-destructive">{errors.grade.message}</p>}
            </div>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Assign grade
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
