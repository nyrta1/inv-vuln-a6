"use client";
import { useAuthStore } from "@/store/auth.store";
import { useQuery } from "@tanstack/react-query";
import { gradesService } from "@/services/grades.service";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/layout/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AppAreaChart } from "@/components/charts/area-chart";
import { GraduationCap, BookOpen, Trophy, Users, ClipboardCheck, Activity } from "lucide-react";

const teacherChart = [
  { name: "Mon", value: 4 }, { name: "Tue", value: 7 }, { name: "Wed", value: 5 },
  { name: "Thu", value: 9 }, { name: "Fri", value: 6 }, { name: "Sat", value: 3 }, { name: "Sun", value: 2 },
];
const adminChart = [
  { name: "Wk1", value: 12 }, { name: "Wk2", value: 19 }, { name: "Wk3", value: 15 },
  { name: "Wk4", value: 24 }, { name: "Wk5", value: 18 }, { name: "Wk6", value: 28 },
];

function StudentDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["grades", "me"], queryFn: () => gradesService.myGrades(0, 100) });
  const total = data?.length ?? 0;
  const subjects = new Set(data?.map((g) => g.subject)).size;
  const chartData = (data ?? []).slice(0, 8).map((g) => ({ name: g.subject.slice(0, 6), value: g.grade.charCodeAt(0) - 64 }));
  return (
    <>
      <PageHeader title="Student Dashboard" description="Your academic snapshot" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <StatCard label="Total grades" value={isLoading ? "—" : total} icon={GraduationCap} trend="across all subjects" />
        <StatCard label="Subjects" value={isLoading ? "—" : subjects} icon={BookOpen} trend="enrolled" />
        <StatCard label="Top grade" value={data?.[0]?.grade ?? "—"} icon={Trophy} trend="latest entry" />
      </div>
      <Card>
        <CardHeader><CardTitle>Recent performance</CardTitle></CardHeader>
        <CardContent>{isLoading ? <Skeleton className="h-[280px] w-full" /> : <AppAreaChart data={chartData} />}</CardContent>
      </Card>
    </>
  );
}

function TeacherDashboard() {
  return (
    <>
      <PageHeader title="Teacher Dashboard" description="Overview of your grading activity" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <StatCard label="Grades issued" value={36} icon={GraduationCap} trend="+12 this week" />
        <StatCard label="Active students" value={48} icon={Users} trend="across courses" />
        <StatCard label="Subjects" value={4} icon={BookOpen} trend="taught this term" />
      </div>
      <Card>
        <CardHeader><CardTitle>Grading activity</CardTitle></CardHeader>
        <CardContent><AppAreaChart data={teacherChart} /></CardContent>
      </Card>
    </>
  );
}

function AdminDashboard() {
  return (
    <>
      <PageHeader title="Admin overview" description="System-wide health and activity" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard label="Total users" value={248} icon={Users} trend="+18 this month" />
        <StatCard label="Pending applications" value={12} icon={ClipboardCheck} trend="awaiting review" />
        <StatCard label="Grades issued" value={1356} icon={GraduationCap} trend="all-time" />
        <StatCard label="Audit events" value={482} icon={Activity} trend="last 30 days" />
      </div>
      <Card>
        <CardHeader><CardTitle>Application volume</CardTitle></CardHeader>
        <CardContent><AppAreaChart data={adminChart} /></CardContent>
      </Card>
    </>
  );
}

export default function Dashboard() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === "TEACHER") return <TeacherDashboard />;
  if (role === "ADMIN") return <AdminDashboard />;
  return <StudentDashboard />;
}
