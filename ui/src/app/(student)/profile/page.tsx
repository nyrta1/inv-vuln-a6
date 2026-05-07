"use client";
import { useAuthStore } from "@/store/auth.store";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Profile" description="Your account information" />
      <Card>
        <CardHeader><CardTitle>Account</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16"><AvatarFallback className="text-lg">{user?.email?.slice(0,2).toUpperCase()}</AvatarFallback></Avatar>
            <div className="space-y-1">
              <p className="text-lg font-semibold">{user?.email}</p>
              <Badge>{user?.role}</Badge>
              <p className="text-sm text-muted-foreground">User ID: {user?.id}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
