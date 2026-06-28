
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle } from "lucide-react";
import { addSubscriber } from "@/lib/actions";

export function JoinWaitlist() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return;
    }
    setIsLoading(true);
    
    try {
      const result = await addSubscriber(email);
      if (result.success) {
        setIsSubmitted(true);
      } else {
        console.error(result.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <section id="waitlist" className="w-full py-24 sm:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-accent p-12 shadow-2xl">
          <div className="absolute inset-0 bg-black/20 mix-blend-multiply"></div>
          <div className="relative flex flex-col items-center text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline text-primary-foreground">
              Ready to Transform Your Health Journey?
            </h2>
            <p className="max-w-[600px] text-primary-foreground/90 md:text-xl">
              Join our waitlist and be among the first to experience the
              future of healthcare when we launch.
            </p>
            {isSubmitted ? (
              <div className="flex items-center gap-2 text-lg font-medium bg-background/20 text-white py-3 px-6 rounded-full backdrop-blur-sm">
                <CheckCircle className="h-6 w-6 text-green-400" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-md space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    className="flex-1 bg-white/90 text-neutral-900 placeholder:text-muted-foreground border-transparent focus:ring-2 focus:ring-primary-foreground h-12 text-base focus:animate-input-glow"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Email for waitlist"
                    disabled={isLoading}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    variant="secondary"
                    className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 w-full sm:w-auto h-12"
                    disabled={isLoading || !email}
                  >
                    {isLoading ? "Subscribing..." : "Subscribe"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
