"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const stub = [
  { id: 1, email: "alice@school.edu", role: "STUDENT" },
  { id: 2, email: "bob@school.edu", role: "TEACHER" },
  { id: 3, email: "carol@school.edu", role: "ADMIN" },
  { id: 4, email: "dan@example.com", role: "APPLICANT" },
];

export default function AdminUsersPage() {
  return (
    <div>
      <PageHeader title="Users" description="All users in the system" />
      <Card>
        <CardHeader>
          <CardTitle>Directory</CardTitle>
          <CardDescription>Backend list endpoint not exposed yet — sample data shown.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead><TR><TH>ID</TH><TH>Email</TH><TH>Role</TH></TR></THead>
            <TBody>
              {stub.map((u) => (
                <TR key={u.id}>
                  <TD className="text-muted-foreground">#{u.id}</TD>
                  <TD className="font-medium">{u.email}</TD>
                  <TD><Badge variant="secondary">{u.role}</Badge></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
