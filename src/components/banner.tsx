
import { HardHat } from 'lucide-react';
import Link from 'next/link';

export function Banner() {
  return (
    <div className="bg-secondary/50 text-secondary-foreground py-2 px-4 text-center text-sm font-medium w-full flex items-center justify-center gap-2 border-b">
      <HardHat className="h-4 w-4 text-primary" />
      <span>This website is currently under development. Stay tuned for exciting updates!</span>
    </div>
  );
}
