
import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3 font-bold text-2xl text-primary", className)}>
      <Image src="/favicon-180x180.png" alt="Dr. MatieAI™ (Pty) Ltd Logo" width={40} height={40} className="h-10 w-auto rounded-md" />
      <span className="text-xl sm:text-2xl">Dr. MatieAI™ (Pty) Ltd</span>
    </Link>
  );
}
