import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  HeartPulse,
  Stethoscope,
  TrendingUp,
  Users,
  ShieldAlert,
  Siren,
  BrainCircuit,
  CalendarCheck,
  ShoppingBasket,
  LayoutDashboard,
  MapPin,
  Bot,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: <HeartPulse className="w-8 h-8 text-primary" />,
    title: "Smart Health Check-Up™",
    description: "AI symptom checker for instant health insights.",
    href: "/smart-health-checkup",
    isGenAI: true,
  },
  {
    icon: <Bot className="w-8 h-8 text-primary" />,
    title: "Chat with Aura",
    description: "Talk with Aura, your AI therapist, for a supportive conversation.",
    href: "/mind-care/chat",
    isGenAI: true,
  },
  {
    icon: <ShieldAlert className="w-8 h-8 text-primary" />,
    title: "Risk Buddy™",
    description: "Life’s risks, big or small—advice and tools just for you.",
    href: "/risk-buddy",
    isGenAI: true,
  },
  {
    icon: <CalendarCheck className="w-8 h-8 text-primary" />,
    title: "Easy Booking™",
    description: "Find and book appointments with doctors quickly.",
    href: "/easy-booking",
  },
  {
    icon: <Users className="w-8 h-8 text-primary" />,
    title: "Health Buddies™",
    description: "Connect with others, chat privately, and create support groups.",
    href: "/health-buddies",
  },
  {
    icon: <Siren className="w-8 h-8 text-primary" />,
    title: "Emergency SOS",
    description: "Quick access to emergency assistance and alerts.",
    href: "/emergency-sos",
  },
  {
    icon: <BrainCircuit className="w-8 h-8 text-primary" />,
    title: "Mind Care™",
    description: "Mental health support, resources, and wellness tips.",
    href: "/mind-care",
  },
  {
    icon: <Stethoscope className="w-8 h-8 text-primary" />,
    title: "Get Care",
    description: "Connect with healthcare professionals for diagnosis & treatment.",
    href: "/easy-booking",
  },
  {
    icon: <ShoppingBasket className="w-8 h-8 text-primary" />,
    title: "Health Shop™",
    description: "Buy safe, verified health products and supplements.",
  },
  {
    icon: <LayoutDashboard className="w-8 h-8 text-primary" />,
    title: "My Dashboard",
    description: "Your personal health records, trends, and history.",
    href: "/dashboard",
  },
  {
    icon: <MapPin className="w-8 h-8 text-primary" />,
    title: "Find a Provider",
    description: "Discover trusted healthcare providers near you.",
    href: "/easy-booking",
  },
  {
    icon: <TrendingUp className="w-8 h-8 text-primary" />,
    title: "Health Trends",
    description: "See global and local health developments.",
  },
];

export function FeatureShowcase() {
  const renderCardContent = (feature: any) => (
    <Card className="flex flex-col bg-card/60 backdrop-blur-md border-border/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:bg-card/90 hover:border-primary/50 h-full cursor-default select-none relative group">
      <div className="p-6 flex-grow flex flex-col">
        <div className="flex items-start justify-between mb-4">
            {feature.icon}
            <div className="flex items-center gap-2">
                {feature.isGenAI && <Badge variant="outline" className="border-accent text-accent">AI</Badge>}
            </div>
        </div>
        <CardHeader className="p-0">
          <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-2 flex-grow">
          <p className="text-sm text-muted-foreground">{feature.description}</p>
        </CardContent>
        <div className="mt-6 pt-4 border-t border-border/50">
            {feature.href ? (
                <Link href={feature.href} className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-primary group-hover:underline">
                    Access Feature <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
            ) : (
                <div className="flex items-center justify-center gap-2 px-3 py-2 bg-muted/50 rounded-lg">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Coming Soon</span>
                </div>
            )}
        </div>
      </div>
    </Card>
  );

  return (
    <section id="features" className="w-full py-16 sm:py-24">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
            A New Era of Personal Healthcare
          </h2>
          <p className="max-w-[700px] text-muted-foreground md:text-xl">
            Explore the powerful features designed to put you in control of your health.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {features.map((feature: any) => (
              <div key={feature.title} className="flex">
                {renderCardContent(feature)}
              </div>
          ))}
        </div>
      </div>
    </section>
  );
}
