import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AccessDenied({
  title = "Access Restricted",
  message = "You do not have permission to view this section. Contact the Super Admin if you need access.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <Card className="mx-auto mt-8 max-w-lg border-[#E5E7EB]">
      <CardContent className="flex flex-col items-center py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#111827]">{title}</h2>
        <p className="mt-2 text-sm text-[#64748B]">{message}</p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/admin/dashboard">Back to Dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
