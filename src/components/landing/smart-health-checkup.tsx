"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { smartHealthCheckup, SmartHealthCheckupOutput } from "@/lib/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Stethoscope, LifeBuoy, ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion, CalendarCheck } from "lucide-react";
import Markdown from 'react-markdown';
import { cn } from "@/lib/utils";

export function SmartHealthCheckup() {
  const [symptomsInput, setSymptomsInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<SmartHealthCheckupOutput | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleGenerateCheckup = async () => {
    if (!symptomsInput.trim()) return;

    setIsLoading(true);
    setAiResponse(null);
    setIsDialogOpen(true); // Open the dialog to show loading state

    try {
      const response = await smartHealthCheckup({ symptomsInput });
      setAiResponse(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
    const handleFindClinic = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        const { latitude, longitude } = position.coords;
        const url = `https://www.google.com/maps/search/clinic+or+hospital/@${latitude},${longitude},14z`;
        window.open(url, "_blank");
      }, () => {
        window.open("https://www.google.com/maps/search/clinic+or+hospital", "_blank");
      });
    } else {
      window.open("https://www.google.com/maps/search/clinic+or+hospital", "_blank");
    }
  };

  const renderActionButton = (button: { label: string, action: string }) => {
    let FullButton;
    const buttonClasses = "w-full sm:w-auto";

    switch (button.action) {
      case "selfCare":
        FullButton = <Button key={button.action} className={buttonClasses} variant="secondary">{button.label}</Button>;
        break;
      case "talkAINurse":
        FullButton = <Button key={button.action} className={buttonClasses} variant="outline">Talk to an AI Nurse</Button>;
        break;
      case "emergency":
        FullButton = <Button key={button.action} className={buttonClasses} variant="destructive">{button.label}</Button>;
        break;
      default:
        FullButton = null;
    }
    return FullButton;
  };
  
  const getRiskLevelStyles = (riskLevel: string) => {
    const risk = riskLevel.toLowerCase();
    if (risk.includes('normal')) return { icon: <ShieldCheck className="w-6 h-6 text-green-600" />, className: 'bg-green-100 border-green-200 dark:bg-green-900/30 dark:border-green-800 text-green-800 dark:text-green-200' };
    if (risk.includes('moderate')) return { icon: <ShieldAlert className="w-6 h-6 text-yellow-600" />, className: 'bg-yellow-100 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200' };
    if (risk.includes('high')) return { icon: <ShieldAlert className="w-6 h-6 text-orange-600" />, className: 'bg-orange-100 border-orange-200 dark:bg-orange-900/30 dark:border-orange-800 text-orange-800 dark:text-orange-200' };
    if (risk.includes('emergency')) return { icon: <ShieldX className="w-6 h-6 text-red-600" />, className: 'bg-red-100 border-red-200 dark:bg-red-900/30 dark:border-red-800 text-red-800 dark:text-red-200' };
    return { icon: <ShieldQuestion className="w-6 h-6 text-gray-600" />, className: 'bg-gray-100 border-gray-200 dark:bg-gray-700/30 dark:border-gray-600 text-gray-800 dark:text-gray-200' };
  };

  const MarkdownComponents = {
      h1: ({node, ...props}: any) => <h3 className="font-bold text-xl mt-4 mb-2 flex items-center gap-2 text-foreground"><Stethoscope className="w-5 h-5 text-primary" />{props.children}</h3>,
      h2: ({node, ...props}: any) => <h4 className="font-bold text-lg mt-3 mb-2 flex items-center gap-2 text-foreground"><LifeBuoy className="w-5 h-5 text-primary" />{props.children}</h4>,
      h3: ({node, ...props}: any) => <h5 className="font-semibold text-base mt-2 mb-1 text-foreground">{props.children}</h5>,
      p: ({node, ...props}: any) => <p className="text-base text-foreground/90 mb-2">{props.children}</p>,
      ol: ({node, ...props}: any) => <ol className="list-decimal list-inside space-y-1 text-base text-foreground/90">{props.children}</ol>,
      ul: ({node, ...props}: any) => <ul className="list-disc list-inside space-y-1 text-base text-foreground/90">{props.children}</ul>,
      li: ({node, ...props}: any) => <li className="pl-2">{props.children}</li>,
  };


  return (
    <section className="w-full py-12 sm:py-16 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid gap-6 lg:grid-cols-5 lg:gap-12 xl:grid-cols-5">
          <div className="flex flex-col justify-center space-y-4 lg:col-span-3">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl lg:text-6xl/none font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent [@supports(not(background-clip:text))]:text-primary">
                Smart Health Check-Up™
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Tell us how you feel, get instant health insights. Describe your symptoms or health concerns below.
              </p>
            </div>
            <div className="w-full space-y-4 pt-4">
              <Textarea 
                placeholder="For example: 'I've had a persistent headache and felt tired for the last 3 days...'" 
                className="h-36 bg-card/50 placeholder:text-muted-foreground border-border/50 focus:border-primary backdrop-blur-sm md:text-sm focus:animate-input-glow"
                value={symptomsInput}
                onChange={(e) => setSymptomsInput(e.target.value)}
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      size="lg" 
                      variant="default" 
                      onClick={handleGenerateCheckup}
                      disabled={!symptomsInput.trim() || isLoading}
                      className="transition-all duration-300 hover:shadow-lg hover:shadow-primary/50"
                    >
                      {isLoading ? "Analyzing..." : "Get Advice"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl overflow-y-auto max-h-[90vh]">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-headline">Dr. Matie™ Health Insight</DialogTitle>
                    </DialogHeader>
                    
                    {isLoading ? (
                      <div className="space-y-4 py-4">
                        <Skeleton className="h-12 w-full rounded-xl" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-24 w-full rounded-xl" />
                      </div>
                    ) : aiResponse ? (
                      <div className="space-y-6 py-4">
                        <div className={cn("p-4 border-2 rounded-2xl shadow-sm", getRiskLevelStyles(aiResponse.riskLevel).className)}>
                            <div className="flex items-center gap-4">
                                <div className="bg-white/50 p-2 rounded-full shadow-inner">
                                    {getRiskLevelStyles(aiResponse.riskLevel).icon}
                                </div>
                                <h3 className="font-bold text-xl tracking-tight uppercase">{aiResponse.riskLevel}</h3>
                            </div>
                        </div>
                        
                        <div className="prose prose-base max-w-none text-foreground dark:prose-invert">
                            <Markdown components={MarkdownComponents}>
                                {aiResponse.possibleCauses}
                            </Markdown>
                        </div>
                        
                        <div className="prose prose-lg max-w-none text-foreground dark:prose-invert border-t pt-4">
                            <Markdown components={MarkdownComponents}>
                                {aiResponse.advice}
                            </Markdown>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-6 border-t">
                            <Button onClick={handleFindClinic} variant="outline"><MapPin className="mr-2 h-4 w-4"/> Find Clinic</Button>
                            <Button asChild variant="outline"><Link href="/easy-booking"><CalendarCheck className="mr-2 h-4 w-4" /> Book Appointment</Link></Button>
                            {aiResponse.actionButtons.map((button) => renderActionButton(button))}
                        </div>
                        
                        <Alert className="bg-primary/5 border-primary/20">
                            <AlertTitle className="font-bold text-primary">Next Step: Secure Your Records</AlertTitle>
                            <AlertDescription className="text-sm">
                                To track this checkup and share it with your doctor, please <Link href="/login" className="font-bold underline">Login</Link> to your dashboard.
                            </AlertDescription>
                        </Alert>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-muted-foreground">
                        Something went wrong. Please try again.
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/easy-booking">Easy Booking™</Link>
                </Button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center lg:col-span-2">
            <img src="/brand-logo.png" alt="Dr. MatieAI™ (Pty) Ltd" className="brand-logo" />
          </div>
        </div>
      </div>
    </section>
  );
}
