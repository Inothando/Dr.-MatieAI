
"use client";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import Link from 'next/link';

export function Vision() {
  return (
    <section id="vision" className="w-full py-24 sm:py-32 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-8">
          <Logo className="h-12 w-auto" />
          <h2 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Our Vision for Global Healthcare
          </h2>
          <p className="max-w-[850px] text-muted-foreground md:text-2xl leading-relaxed">
            Our vision is to build a world of <span className="text-accent">health without borders</span>, where proactive, personalized healthcare is in everyone's hands. We combine instant AI-driven health analysis with practical tools to help you connect with health providers effortlessly. By building a supportive peer community and providing direct access to care, we're making trusted health guidance accessible to everyone, everywhere, despite their location, language, or economic status.
          </p>
          <Button 
            asChild
            size="lg" 
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/30 text-lg px-8 py-6"
          >
            <Link href="/#features">Be Part of Our Journey</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
