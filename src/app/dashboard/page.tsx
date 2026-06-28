
"use client";

import dynamic from 'next/dynamic';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
    HeartPulse, ShieldAlert, CalendarCheck, Users, ArrowRight, Bell, Settings,
    Siren, BrainCircuit, Stethoscope, ShoppingBasket, MapPin, TrendingUp, Bot, Video, FileText, Sparkles, Crown, Download, CheckCircle2
} from "lucide-react";
import Link from "next/link";
import imageData from '@/lib/placeholder-images.json';
import { Badge } from '@/components/ui/badge';
import { DonationSection } from '@/components/landing/donation-section';
import { useAppointments } from '@/hooks/use-appointments';
import { format, isFuture } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const DashboardPage = () => {
  const { user } = useUser();
  const { appointments, loading } = useAppointments();

  // Mock subscription data for UI presentation
  const isPro = false;
  const aiCheckupsRemaining = 8;

  const upcomingAppointments = appointments
    ?.map(apt => ({
        ...apt,
        appointmentDate: apt.preferredDate ? new Date(apt.preferredDate.split(',').slice(0, 2).join(',') + ',' + new Date().getFullYear()) : new Date(0)
    }))
    .filter(apt => apt.appointmentDate && isFuture(apt.appointmentDate))
    .sort((a, b) => a.appointmentDate.getTime() - b.appointmentDate.getTime());


  const features = [
    {
      icon: <HeartPulse className="w-6 h-6 text-primary" />,
      title: "Smart Health Check-Up™",
      description: "Instant AI-powered symptom analysis.",
      href: "/smart-health-checkup",
      isGenAI: true,
      color: "from-blue-500/20 to-cyan-500/20"
    },
    {
        icon: <Bot className="w-6 h-6 text-primary" />,
        title: "Chat with Aura",
        description: "Your empathetic AI mental health guide.",
        href: "/mind-care/chat",
        isGenAI: true,
        color: "from-purple-500/20 to-pink-500/20"
    },
    {
      icon: <ShieldAlert className="w-6 h-6 text-primary" />,
      title: "Risk Buddy™",
      description: "Advice on life's risks, big or small.",
      href: "/risk-buddy",
      isGenAI: true,
      color: "from-green-500/20 to-emerald-500/20"
    },
    {
      icon: <CalendarCheck className="w-6 h-6 text-primary" />,
      title: "Easy Booking™",
      description: "Book doctors with instant availability.",
      href: "/easy-booking",
      color: "from-orange-500/20 to-amber-500/20"
    },
    {
      icon: <Users className="w-6 h-6 text-primary" />,
      title: "Health Buddies™",
      description: "Connect with your health community.",
      href: "/health-buddies",
      color: "from-indigo-500/20 to-blue-500/20"
    },
     {
      icon: <Siren className="w-6 h-6 text-destructive" />,
      title: "Emergency SOS",
      description: "One-tap alerts and safety guides.",
      href: "/emergency-sos",
      color: "from-red-500/20 to-rose-500/20"
    },
    {
      icon: <BrainCircuit className="w-6 h-6 text-primary" />,
      title: "Mind Care™",
      description: "Meditation, breathing, and journals.",
      href: "/mind-care",
      color: "from-teal-500/20 to-cyan-500/20"
    },
     {
      icon: <Stethoscope className="w-6 h-6 text-primary" />,
      title: "Get Care",
      description: "Direct connection to specialists.",
    },
    {
      icon: <ShoppingBasket className="w-6 h-6 text-primary" />,
      title: "Health Shop™",
      description: "Verified health products.",
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-primary" />,
      title: "Health Trends",
      description: "Global health developments.",
    },
  ];

  return (
    <div className="py-12 px-4 container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div className="flex items-center gap-5">
            <div className="relative">
                <Avatar className="h-20 w-20 border-2 border-primary/20 shadow-xl">
                  <AvatarImage src={user?.photoURL || imageData.avatars.janeDoe} alt="User Avatar" />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 bg-green-500 h-5 w-5 rounded-full border-4 border-background ring-1 ring-black/5"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl sm:text-4xl font-bold font-headline tracking-tight">How are you, {user?.displayName?.split(' ')[0]}?</h1>
                {isPro ? <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-none shadow-sm"><Crown className="w-3 h-3 mr-1"/> PRO</Badge> : null}
              </div>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                {!isPro && <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-full">{aiCheckupsRemaining} Free Check-ups left</span>}
                <Sparkles className="w-4 h-4 text-primary" />
                {isPro ? "Unlimited AI mode active." : "Upgrade to Pro for unlimited AI access."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!isPro && (
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 rounded-full px-6">
                    Upgrade to Pro (R49)
                </Button>
            )}
            <Button variant="outline" size="icon" className="rounded-full"><Bell className="w-5 h-5"/></Button>
            <Button variant="outline" size="icon" className="rounded-full"><Settings className="w-5 h-5"/></Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <Card className="overflow-hidden border-none shadow-2xl bg-gradient-to-r from-primary via-accent to-primary relative group">
              <div className="absolute inset-0 bg-black/10 transition-opacity group-hover:bg-black/5"></div>
              <CardHeader className="flex flex-col sm:flex-row items-center justify-between relative z-10 p-8">
                <div className="text-center sm:text-left mb-6 sm:mb-0">
                  <CardTitle className="text-2xl sm:text-3xl text-white font-headline">Medical Onboarding</CardTitle>
                  <CardDescription className="text-white/80 text-lg">Secure your profile for faster care.</CardDescription>
                </div>
                <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-bold shadow-lg transition-transform hover:scale-105">
                  <Link href="/onboarding">
                    <FileText className="mr-2 h-5 w-5"/> Start
                  </Link>
                </Button>
              </CardHeader>
            </Card>

            <Card className={cn("overflow-hidden border-none shadow-2xl relative group", isPro ? "bg-gradient-to-r from-amber-500 to-orange-600" : "bg-muted")}>
              {!isPro && (
                  <div className="absolute top-0 right-0 p-4 z-20">
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">
                          <Crown className="w-3 h-3 mr-1" /> Premium
                      </Badge>
                  </div>
              )}
              <CardHeader className="flex flex-col sm:flex-row items-center justify-between relative z-10 p-8">
                <div className="text-center sm:text-left mb-6 sm:mb-0">
                  <CardTitle className={cn("text-2xl sm:text-3xl font-headline", isPro ? "text-white" : "text-foreground")}>Patient Pro Benefits</CardTitle>
                  {!isPro ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-4 text-sm">
                          <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Unlimited AI Checkups</p>
                          <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Health Record Export (PDF)</p>
                          <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Full Mind Care Library</p>
                          <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Unlimited Aura Therapy</p>
                      </div>
                  ) : (
                      <CardDescription className="text-white/80 text-lg">You have full access to all premium features.</CardDescription>
                  )}
                </div>
                <Button variant={isPro ? "secondary" : "default"} size="lg" className={cn("font-bold shadow-lg", !isPro && "bg-amber-500 hover:bg-amber-600")}>
                  {isPro ? <><Download className="mr-2 h-5 w-5"/> Export Health Summary</> : <><Sparkles className="mr-2 h-5 w-5"/> Upgrade Now (R49)</>}
                </Button>
              </CardHeader>
            </Card>
        </div>

        <h2 className="text-2xl font-bold font-headline mb-6">Explore Your Health Ecosystem</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-12">
        {features.map((feature) => (
            <Card key={feature.title} className={cn(
                "bg-card/80 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col group overflow-hidden",
                feature.color ? `bg-gradient-to-br ${feature.color}` : ""
            )}>
                <div className="p-5 flex-grow">
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-background rounded-xl shadow-inner group-hover:scale-110 transition-transform">
                            {feature.icon}
                        </div>
                        <div className="flex items-center gap-1.5">
                            {feature.isGenAI && <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 font-bold text-[10px]">AI</Badge>}
                            {!feature.href && <Badge variant="secondary" className="text-[10px] uppercase font-bold">Coming Soon</Badge>}
                        </div>
                    </div>
                    <CardHeader className="p-0">
                        <CardTitle className="text-lg font-bold font-headline tracking-tight">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 pt-2">
                        <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </CardContent>
                </div>
                <div className="p-5 pt-0 mt-auto">
                    {feature.href ? (
                        <Button asChild variant="ghost" className="w-full justify-between h-9 text-xs font-semibold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <Link href={feature.href}>
                                Open Feature <ArrowRight className="h-4 w-4 ml-2" />
                            </Link>
                        </Button>
                    ) : (
                        <Button className="w-full justify-between h-9 text-xs font-medium opacity-50" disabled>
                            <Bell className="h-4 w-4" /> Notify Me
                        </Button>
                    )}
                </div>
            </Card>
        ))}
        </div>
        
        <div className="my-12">
          <DonationSection />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
             <Card className="lg:col-span-2 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg overflow-hidden">
                <CardHeader className="border-b bg-muted/30">
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="text-xl font-headline">Live Appointments</CardTitle>
                            <CardDescription>Your upcoming virtual and in-person consultations.</CardDescription>
                        </div>
                        <Button asChild variant="link" className="text-primary font-semibold">
                            <Link href="/easy-booking">Book New <ArrowRight className="ml-1 h-4 w-4"/></Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        {loading && (
                            <>
                                <Skeleton className="h-24 w-full rounded-xl" />
                                <Skeleton className="h-24 w-full rounded-xl" />
                            </>
                        )}
                        {!loading && upcomingAppointments && upcomingAppointments.length > 0 ? (
                           upcomingAppointments.map((apt) => (
                            <div key={apt.id} className="flex items-center justify-between p-5 bg-secondary/30 border rounded-xl hover:bg-secondary/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="bg-primary/10 p-3 rounded-full">
                                        <Video className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">{apt.providerName}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {format(apt.appointmentDate, 'PPP')} • {apt.preferredTime}
                                        </p>
                                    </div>
                                </div>
                                <Button asChild size="lg" className="rounded-full shadow-lg">
                                    <Link href={`/video/${apt.videoCallId}`}>
                                        Join Call
                                    </Link>
                                </Button>
                            </div>
                           ))
                        ) : !loading && (
                            <div className="text-center py-12 px-6 flex flex-col items-center gap-4 border-2 border-dashed rounded-2xl bg-muted/5">
                                <div className="p-4 bg-muted rounded-full">
                                    <Stethoscope className="w-10 h-10 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold text-muted-foreground">No upcoming consultations</p>
                                    <p className="text-sm text-muted-foreground">When you book an appointment, it will appear here for easy access.</p>
                                </div>
                                <Button asChild variant="outline" className="mt-2 rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                                    <Link href="/easy-booking">Find a Doctor Now</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-6">
                <Card className="bg-card/80 backdrop-blur-sm border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-lg font-headline flex items-center gap-2"><TrendingUp className="text-primary w-5 h-5"/> Health Trends</CardTitle>
                        <CardDescription>Localized insights for your area.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/10">
                            <p className="text-xs font-bold text-blue-600 uppercase mb-1">Seasonal Alert</p>
                            <p className="text-sm font-medium">Increased hay fever cases reported in your province.</p>
                        </div>
                        <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10">
                            <p className="text-xs font-bold text-amber-600 uppercase mb-1">Wellness Tip</p>
                            <p className="text-sm font-medium">Try our 5-minute Focus meditation in Mind Care™.</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-primary text-primary-foreground shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-20">
                        <HeartPulse className="w-24 h-24" />
                    </div>
                    <CardHeader className="relative z-10">
                        <CardTitle className="font-headline">Health Buddies™</CardTitle>
                        <CardDescription className="text-primary-foreground/80">Support groups are growing.</CardDescription>
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <p className="text-sm mb-4">Join 150+ members discussing "Managing Stress" today.</p>
                        <Button variant="secondary" className="w-full font-bold" asChild><Link href="/health-buddies">Enter Community</Link></Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}

export default dynamic(() => Promise.resolve(DashboardPage), { ssr: false });
