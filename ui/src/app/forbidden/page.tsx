import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function Forbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <p className="text-sm font-semibold text-primary">403</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Access denied</h1>
        <p className="mt-2 text-muted-foreground">You don't have permission to view this page.</p>
        <Button asChild className="mt-6"><Link href="/">Go home</Link></Button>
      </div>
    </div>
  );
}
