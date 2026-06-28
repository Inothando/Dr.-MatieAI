
'use client';

import { Button } from "@/components/ui/button";
import { CheckCircle, Home, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function ThankYouPage() {
  return (
    <>
      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="text-center space-y-6 max-w-lg">
            <CheckCircle className="w-24 h-24 mx-auto text-green-500 animate-pulse" />
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
                Thank You for Your Support!
            </h1>
            <p className="text-muted-foreground md:text-xl">
                Your contribution makes a world of difference and helps us continue our mission to provide accessible healthcare for all. We couldn't do it without you.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Button asChild size="lg">
                    <Link href="/">
                        <Home className="mr-2" /> Go to Homepage
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/dashboard">
                        <LayoutDashboard className="mr-2" /> Go to Dashboard
                    </Link>
                </Button>
            </div>
        </div>
      </div>
    </>
  );
}
