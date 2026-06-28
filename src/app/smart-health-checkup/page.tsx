
"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { smartHealthCheckup } from "@/ai/flows/smart-health-checkup-flow";
import type { SmartHealthCheckupOutput } from "@/ai/flows/smart-health-checkup-flow";
import { Sparkles, MapPin, Stethoscope, LifeBuoy, ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion, CalendarCheck, Shield, MessageCircle, Send, Upload, X, Mic, Square, Columns, History, Camera, Info, Crown, AlertTriangle, CheckCircle2 } from "lucide-react";
import Markdown from 'react-markdown';
import { cn } from "@/lib/utils";
import { useLocation } from '@/context/location-provider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth, useFirestore } from '@/firebase';
import { collection, query, where, orderBy, onSnapshot, Unsubscribe, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';

type HistoryItem = {
  id?: string;
  date: string;
  symptoms: string;
  risk: string;
};

type Message = {
    id: string;
    text: React.ReactNode;
    sender: 'user' | 'ai';
    isTyping?: boolean;
    avatar?: string | null;
    name?: string | null;
    imagePreview?: string | null;
}

const getRiskLevelStyles = (riskLevel: string) => {
  if (!riskLevel) {
    return {
      icon: <ShieldQuestion className="w-6 h-6 sm:w-8 sm:h-8 text-gray-600" />,
      className: 'bg-gray-100 border-gray-200'
    };
  }
  const risk = riskLevel.toLowerCase();
  if (risk.includes('normal')) {
    return {
      icon: <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />,
      className: 'bg-green-100 border-green-200 dark:bg-green-900/30 dark:border-green-800'
    };
  }
  if (risk.includes('moderate')) {
    return {
      icon: <ShieldAlert className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-600" />,
      className: 'bg-yellow-100 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-800'
    };
  }
  if (risk.includes('high')) {
    return {
      icon: <ShieldAlert className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600" />,
      className: 'bg-orange-100 border-orange-200 dark:bg-orange-900/30 dark:border-orange-800'
    };
  }
  if (risk.includes('emergency')) {
    return {
      icon: <ShieldX className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" />,
      className: 'bg-red-100 border-red-200 dark:bg-red-900/30 dark:border-red-800'
    };
  }
  return {
    icon: <ShieldQuestion className="w-6 h-6 sm:w-8 sm:h-8 text-gray-600" />,
    className: 'bg-gray-100 border-gray-200'
  };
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

const renderActionButton = (button: {label: string, action: string}) => {
    let FullButton;
    const buttonClasses = "w-full sm:w-auto";

    switch (button.action) {
      case "selfCare":
        FullButton = <Button key={button.action} className={buttonClasses} variant="secondary">{button.label}</Button>;
        break;
      case "riskBuddy":
         FullButton = (
          <Button key={button.action} asChild className={buttonClasses} variant="outline">
            <Link href="/risk-buddy">
              <Shield className="mr-2" /> Chat with Risk Buddy 🛡️
            </Link>
          </Button>
        );
        break;
      case "emergency":
        FullButton = (
            <Button key={button.action} asChild className={buttonClasses} variant="destructive">
                <Link href="/emergency-sos">{button.label}</Link>
            </Button>
        );
        break;
      default:
        FullButton = null;
    }
    return FullButton;
};

const AIResponseCard = ({ response }: { response: SmartHealthCheckupOutput | null }) => {
    if (!response) return null;

    const MarkdownComponents: object = {
        h1: ({node, ...props}) => <h3 className="font-bold text-lg mt-4 mb-2 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-primary" />{props.children}</h3>,
        h2: ({node, ...props}) => <h4 className="font-bold text-md mt-3 mb-2 flex items-center gap-2"><LifeBuoy className="w-5 h-5 text-primary" />{props.children}</h4>,
        h3: ({node, ...props}) => <h5 className="font-semibold text-base mt-2 mb-1">{props.children}</h5>,
        p: ({node, ...props}) => <p className="mb-2">{props.children}</p>,
        ol: ({node, ...props}) => <ol className="list-decimal list-inside space-y-1">{props.children}</ol>,
        ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-1">{props.children}</ul>,
        li: ({node, ...props}) => <li className="pl-2">{props.children}</li>,
        strong: ({ node, ...props }) => {
            const content = props.children?.[0];
            if (typeof content === 'string' && content.startsWith('_glow_') && content.endsWith('_glow_')) {
              const cleanedContent = content.replace(/_glow_/g, '');
              return <strong className="remedy-glow font-bold text-primary">{cleanedContent}</strong>;
            }
            return <strong className="font-bold">{props.children}</strong>;
        },
    }

    return (
      <Card className="w-full bg-card/80 backdrop-blur-sm border-none shadow-none">
        <CardContent className="space-y-4 p-0">
            <div className={cn("p-4 border-2 rounded-2xl shadow-sm mb-6", getRiskLevelStyles(response.riskLevel).className)}>
                <div className="flex items-center gap-4">
                    <div className="bg-white/50 p-2 rounded-full shadow-inner">
                        {getRiskLevelStyles(response.riskLevel).icon}
                    </div>
                    <h3 className="font-bold text-xl tracking-tight uppercase">{response.riskLevel}</h3>
                </div>
            </div>
            <div className="prose prose-base max-w-none text-foreground dark:prose-invert">
                <Markdown components={MarkdownComponents}>
                    {response.possibleCauses}
                </Markdown>
            </div>
            <div className="prose prose-xl max-w-none text-foreground dark:prose-invert border-t pt-4 mt-4">
                <Markdown components={MarkdownComponents}>
                    {response.advice}
                </Markdown>
            </div>
            <div className="flex flex-wrap gap-2 pt-6 mt-6 border-t">
                <Button onClick={handleFindClinic} size="lg" className="rounded-full"><MapPin className="mr-2 h-5 w-5"/> Find Clinic</Button>
                <Button asChild variant="outline" size="lg" className="rounded-full"><Link href="/easy-booking"><CalendarCheck className="mr-2 h-5 w-5" /> Book Appointment</Link></Button>
                {response.actionButtons.map((button) => renderActionButton(button))}
            </div>
        </CardContent>
      </Card>
    )
};

const FormView = ({
    feelings,
    feelingEmoji,
    setFeelingEmoji,
    symptomsInput,
    setSymptomsInput,
    fileInputRef,
    handlePhotoUpload,
    imagePreview,
    removePhoto,
    handleGenerateCheckup,
    isLoading,
    aiResponse,
    symptomHistory,
    onSwitchMode,
    isPro,
    remaining
}: {
    feelings: {emoji: string, label: string}[],
    feelingEmoji: string,
    setFeelingEmoji: (emoji: string) => void,
    symptomsInput: string,
    setSymptomsInput: (symptoms: string) => void,
    fileInputRef: React.RefObject<HTMLInputElement>,
    handlePhotoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void,
    imagePreview: string | null,
    removePhoto: () => void,
    handleGenerateCheckup: () => void,
    isLoading: boolean,
    aiResponse: SmartHealthCheckupOutput | null,
    symptomHistory: HistoryItem[],
    onSwitchMode: () => void,
    isPro: boolean,
    remaining: number
}) => (
     <div className="container mx-auto py-12 px-4 space-y-10 max-w-4xl">
        <div className="text-center space-y-4 mb-8">
            <h1 className="text-4xl font-bold tracking-tight font-headline">Smart Health Check-Up™</h1>
            <p className="text-muted-foreground text-lg">Describe your symptoms below for an instant AI-powered health insight.</p>
            
            {!isPro && (
                <div className="max-w-md mx-auto pt-4 space-y-3">
                    <div className="flex justify-between items-end text-sm">
                        <span className="font-bold text-primary flex items-center gap-1.5"><Sparkles className="w-4 h-4"/> Free Tier Access</span>
                        <span className="text-muted-foreground">{remaining} / 10 remaining</span>
                    </div>
                    <Progress value={(remaining / 10) * 100} className="h-2" />
                    <Button variant="outline" size="sm" className="rounded-full text-xs font-bold border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white transition-colors" asChild>
                        <Link href="/dashboard"><Crown className="w-3 h-3 mr-1.5"/> Upgrade for Unlimited AI (R49)</Link>
                    </Button>
                </div>
            )}
        </div>

        <Card className="bg-card p-6 sm:p-8 space-y-10 shadow-2xl border-primary/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <HeartPulse className="w-32 h-32" />
            </div>
            
            <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2"><Sparkles className="text-primary w-5 h-5"/> How are you feeling overall?</h3>
                    <Button variant="ghost" size="sm" className="text-primary font-bold" onClick={onSwitchMode}>
                        <MessageCircle className="mr-2 h-4 w-4" /> Try Chat View
                    </Button>
                </div>
                <TooltipProvider>
                    <div className="flex flex-wrap gap-3">
                        {feelings.map(({ emoji, label }) => (
                            <Tooltip key={emoji}>
                                <TooltipTrigger asChild>
                                    <button
                                        onClick={() => setFeelingEmoji(emoji)}
                                        className={cn(
                                            "flex items-center justify-center p-4 rounded-2xl border-2 transition-all w-16 h-16 hover:bg-primary/5 hover:border-primary/20",
                                            feelingEmoji === emoji ? "border-primary bg-primary/10 scale-110 shadow-lg" : "border-muted bg-background"
                                        )}
                                    >
                                        <span className="text-3xl">{emoji}</span>
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{label}</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </div>
                </TooltipProvider>
            </div>

            <div className="space-y-4 relative z-10">
                 <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-lg">1</div>
                     <div>
                        <h3 className="text-xl font-bold">Describe your symptoms</h3>
                        <p className="text-sm text-muted-foreground">Be detailed. Mention when it started and how it feels.</p>
                    </div>
                </div>
                <Textarea
                    placeholder="For example: 'I've had a sharp pain in my lower back since yesterday morning. It hurts more when I sit down...'"
                    className="min-h-[160px] text-lg p-4 bg-muted/20 focus:bg-background transition-colors rounded-2xl border-2 focus:ring-primary"
                    value={symptomsInput}
                    onChange={(e) => setSymptomsInput(e.target.value)}
                />
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="lg" className="rounded-full" onClick={() => fileInputRef.current?.click()}>
                        <Camera className="mr-2 h-5 w-5" /> Add a Photo
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                    
                    {imagePreview && (
                        <div className="relative group w-24 h-24 shadow-xl rounded-2xl overflow-hidden border-2 border-primary/20">
                            <Image src={imagePreview} alt="Symptom preview" layout="fill" className="object-cover" />
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={removePhoto}
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="space-y-4 relative z-10 border-t pt-8">
                 {remaining <= 0 && !isPro ? (
                    <Card className="border-amber-200 bg-amber-50">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg flex items-center gap-2 text-amber-800"><AlertTriangle className="w-5 h-5"/> Daily Limit Reached</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-amber-700">You've used all 10 free AI checkups. Upgrade to <strong>Patient Pro</strong> for just <strong>R49/month</strong> to unlock:</p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-800 font-medium">
                                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Unlimited AI Analysis</li>
                                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Medical PDF Exports</li>
                                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Unlimited Aura Therapy</li>
                                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Full Mind Care access</li>
                            </ul>
                            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold h-12" asChild>
                                <Link href="/dashboard">Upgrade to Patient Pro (R49)</Link>
                            </Button>
                        </CardContent>
                    </Card>
                 ) : (
                    <Button onClick={handleGenerateCheckup} disabled={isLoading || !symptomsInput} className="w-full text-xl h-16 rounded-2xl font-bold shadow-2xl hover:scale-[1.02] active:scale-95 transition-all" size="lg">
                        {isLoading ? <><Loader2 className="mr-2 h-6 w-6 animate-spin" /> Analyzing...</> : 'Get AI Health Insight'}
                    </Button>
                 )}
                <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                    <Shield className="w-4 h-4" /> Secure & Private Analysis
                </div>
            </div>
        </Card>

        {isLoading && (
          <Card className="bg-card/80 backdrop-blur-sm border-none shadow-2xl p-8 rounded-3xl overflow-hidden animate-pulse-glow">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-2xl font-headline flex items-center gap-3">
                <Loader2 className="animate-spin text-primary" />
                Dr. MatieAI is thinking...
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-0">
                <div className="space-y-3">
                    <Skeleton className="h-12 w-full rounded-2xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
                <div className="space-y-3 border-t pt-6">
                    <Skeleton className="h-8 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
            </CardContent>
          </Card>
        )}

        {aiResponse && !isLoading && (
            <Card className="bg-card/80 backdrop-blur-sm shadow-2xl p-8 rounded-3xl border-2 border-primary/5 animate-in fade-in slide-in-from-bottom-4">
                <AIResponseCard response={aiResponse} />
            </Card>
        )}
        
        <Card className="bg-card/80 backdrop-blur-sm border-border/50 shadow-lg rounded-2xl">
          <CardHeader className="border-b bg-muted/30">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl font-headline flex items-center gap-2"><History className="text-primary w-5 h-5" /> Past Check-ups</CardTitle>
                <Badge variant="outline" className="font-bold">{symptomHistory.length} Recorded</Badge>
              </div>
          </CardHeader>
          <CardContent className="p-6">
              {symptomHistory.length > 0 ? (
                  <div className="grid gap-4">
                      {symptomHistory.map((item, index) => (
                          <div key={item.id || index} className="p-4 bg-secondary/20 hover:bg-secondary/40 border rounded-xl flex justify-between items-center transition-colors group cursor-default">
                              <div className="flex-1 pr-4">
                                  <p className="font-bold text-foreground line-clamp-1 group-hover:line-clamp-none transition-all">{item.symptoms}</p>
                                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                                      <CalendarCheck className="w-3 h-3" />
                                      {item.date}
                                  </p>
                              </div>
                              <Badge className={cn("text-[10px] font-bold uppercase py-1 px-3 rounded-full shrink-0", getRiskLevelStyles(item.risk).className)}>
                                {item.risk.replace("Risk Level: ", "")}
                              </Badge>
                          </div>
                      ))}
                  </div>
              ) : (
                <div className="text-center py-10 flex flex-col items-center gap-3">
                    <Info className="w-10 h-10 text-muted-foreground opacity-20" />
                    <p className="text-muted-foreground font-medium">Your check-up history will appear here.</p>
                </div>
              )}
          </CardContent>
        </Card>

        <p className="text-[10px] text-center text-muted-foreground/60 max-w-md mx-auto uppercase tracking-widest font-bold">
          Disclaimer: Not a medical diagnosis. Always consult a licensed healthcare professional for medical emergencies or conditions.
        </p>
     </div>
);

const ChatView = ({
    messages,
    user,
    chatInput,
    setChatInput,
    isLoading,
    isRecording,
    toggleRecording,
    handleSendChatMessage,
    onSwitchMode,
    fileInputRef,
    handlePhotoUpload,
    removePhoto,
    imagePreview,
    isPro,
    remaining
}: {
    messages: Message[],
    user: any,
    chatInput: string,
    setChatInput: (input: string) => void,
    isLoading: boolean,
    isRecording: boolean,
    toggleRecording: () => void,
    handleSendChatMessage: () => void
    onSwitchMode: () => void;
    fileInputRef: React.RefObject<HTMLInputElement>,
    handlePhotoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void,
    removePhoto: () => void,
    imagePreview: string | null,
    isPro: boolean,
    remaining: number
}) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    return (
      <div className="w-full h-[calc(100vh-80px)] bg-background flex flex-col overflow-hidden relative">
         <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[bottom_left] pointer-events-none"></div>
         <CardHeader className="border-b z-10 bg-background/80 backdrop-blur-md px-6 py-4">
            <div className="flex justify-between items-center max-w-5xl mx-auto w-full">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Avatar className="h-12 w-12 border-2 border-primary shadow-lg">
                            <AvatarImage src="/favicon-180x180.png" />
                            <AvatarFallback>AI</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 h-3 w-3 rounded-full border-2 border-background"></div>
                    </div>
                    <div>
                        <CardTitle className="text-xl font-headline">Dr. MatieAI™</CardTitle>
                        <CardDescription className="flex items-center gap-1.5">
                            {!isPro && <span className="text-[10px] font-bold text-primary mr-2 uppercase tracking-tighter">{remaining} Check-ups Left</span>}
                            <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span> Active
                        </CardDescription>
                    </div>
                </div>
                 <Button variant="outline" size="sm" className="rounded-full hover:bg-primary hover:text-primary-foreground transition-all" onClick={onSwitchMode}>
                    <Columns className="mr-2 h-4 w-4" /> Switch to Form
                </Button>
            </div>
        </CardHeader>
        <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 relative z-0">
            <div className="max-w-3xl mx-auto w-full space-y-8">
                {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground h-[60vh] flex flex-col justify-center items-center gap-6">
                        <div className="p-6 bg-primary/5 rounded-full border border-primary/10 shadow-inner">
                            <MessageCircle className="w-16 h-16 text-primary/40" />
                        </div>
                        <div className="space-y-2">
                            <p className="text-2xl font-bold text-foreground font-headline">How can I help you today?</p>
                            <p className="text-lg">Start by describing your symptoms or any health concerns.</p>
                        </div>
                        {!user && (
                            <Button asChild size="lg" className="rounded-full shadow-xl">
                                <Link href="/login">Login to Start Chat</Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    messages.map((message) => (
                        <div key={message.id} className={cn("flex items-start gap-4 w-full group animate-in fade-in slide-in-from-bottom-2", message.sender === 'user' ? "justify-end" : "justify-start")}>
                            {message.sender === 'ai' && (
                                <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-md">
                                    <AvatarImage src={message.avatar || undefined} />
                                    <AvatarFallback className="bg-primary/10">AI</AvatarFallback>
                                </Avatar>
                            )}
                            <div className={cn("flex flex-col gap-2 max-w-[85%] sm:max-w-2xl", message.sender === 'ai' && 'w-full')}>
                                <div className={cn(
                                    "p-5 rounded-3xl shadow-sm transition-all", 
                                    message.sender === 'user' 
                                        ? "bg-primary text-primary-foreground rounded-tr-none font-medium" 
                                        : "bg-card border border-border/50 rounded-tl-none",
                                    message.isTyping && "animate-pulse border-primary/30"
                                )}>
                                    {message.imagePreview && (
                                      <div className="mb-4 rounded-xl overflow-hidden shadow-lg border-2 border-white/20">
                                        <Image src={message.imagePreview} alt="Symptom image" width={300} height={300} className="w-full h-auto" />
                                      </div>
                                    )}
                                    <div className="prose dark:prose-invert prose-p:leading-relaxed prose-sm sm:prose-base max-none">
                                        {message.text}
                                    </div>
                                </div>
                                <span className={cn("text-[10px] uppercase font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity px-2", message.sender === 'user' ? "text-right" : "text-left")}>
                                    {message.name}
                                </span>
                            </div>

                            {message.sender === 'user' && (
                                <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-md">
                                    <AvatarImage src={message.avatar || undefined} />
                                    <AvatarFallback className="bg-primary/10">{message.name?.[0] || 'U'}</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))
                )}
                {isLoading && messages.length > 0 && messages[messages.length-1].sender === 'user' && (
                    <div className="flex items-start gap-4 w-full animate-in fade-in">
                        <Avatar className="h-10 w-10 border-2 border-primary/20 animate-pulse">
                            <AvatarFallback>AI</AvatarFallback>
                        </Avatar>
                        <div className="bg-card p-5 rounded-3xl rounded-tl-none border border-primary/20 shadow-sm flex items-center gap-3">
                            <div className="flex gap-1">
                                <span className="h-2 w-2 bg-primary/40 rounded-full animate-bounce"></span>
                                <span className="h-2 w-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="h-2 w-2 bg-primary/80 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                            <span className="text-sm font-medium text-muted-foreground italic">AI is analyzing...</span>
                        </div>
                    </div>
                )}
            </div>
        </CardContent>
        <div className="p-6 border-t bg-background/95 backdrop-blur-md shadow-2xl relative z-10">
            <div className="max-w-4xl mx-auto w-full relative">
              <div className="relative group">
                  {imagePreview && (
                      <div className="absolute bottom-full left-0 mb-4 p-2 bg-card border-2 border-primary/20 rounded-2xl shadow-2xl animate-in zoom-in slide-in-from-bottom-2">
                          <div className="relative group w-20 h-20 rounded-xl overflow-hidden">
                              <Image src={imagePreview} alt="Symptom preview" layout="fill" className="object-cover" />
                              <button
                                  className="absolute top-1 right-1 bg-destructive text-white p-1 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
                                  onClick={removePhoto}
                              >
                                  <X className="h-3 w-3" />
                              </button>
                          </div>
                      </div>
                  )}
                  <div className="flex flex-col bg-muted/30 rounded-[2rem] border-2 border-transparent focus-within:border-primary/30 focus-within:bg-background transition-all shadow-inner">
                    <Textarea
                        placeholder={remaining > 0 || isPro ? (user ? "Type your symptoms here..." : "Please log in to chat") : "Daily limit reached. Upgrade to Pro."}
                        className="min-h-[60px] max-h-[200px] resize-none border-none bg-transparent focus-visible:ring-0 text-lg p-6 pr-32 leading-relaxed"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChatMessage(); } }}
                        disabled={isLoading || !user || (remaining <= 0 && !isPro)}
                    />
                    <div className="flex items-center justify-between px-4 pb-4">
                        <div className="flex items-center gap-2">
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 hover:text-primary" onClick={() => fileInputRef.current?.click()} disabled={!user}>
                                            <Camera className="h-5 w-5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>Upload Photo</p></TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" className={cn("rounded-full transition-all", isRecording ? "bg-destructive/10 text-destructive animate-pulse" : "hover:bg-primary/10 hover:text-primary")} onClick={toggleRecording} disabled={!user}>
                                            {isRecording ? <Square className="h-5 w-5 fill-current" /> : <Mic className="h-5 w-5" />}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{isRecording ? 'Stop Recording' : 'Voice Input'}</p></TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <Button 
                            onClick={handleSendChatMessage} 
                            disabled={isLoading || (!chatInput.trim() && !imagePreview) || !user || (remaining <= 0 && !isPro)} 
                            className="rounded-full px-8 font-bold shadow-xl"
                        >
                            <Send className="mr-2 h-4 w-4" /> Send
                        </Button>
                    </div>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
              </div>
               <p className="text-[10px] text-center text-muted-foreground/60 pt-4 font-bold uppercase tracking-tighter">
                Dr. MatieAI™ is a clinical support tool. It does not replace human medical judgment.
              </p>
            </div>
        </div>
      </div>
);
};

const SmartHealthCheckupPage = ({}: {}) => {
  const [interfaceMode, setInterfaceMode] = useState<'form' | 'chat'>('form');
  const [feelingEmoji, setFeelingEmoji] = useState<string>("");
  const [symptomsInput, setSymptomsInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<SmartHealthCheckupOutput | null>(null);
  const [symptomHistory, setSymptomHistory] = useState<HistoryItem[]>([]);
  const { location } = useLocation();
  const { user } = useAuth();
  const firestore = useFirestore();

  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Mocking Pro status and limit for Pillar 1 implementation
  const isPro = false;
  const remaining = 10 - symptomHistory.length;

  const feelings = [
      { emoji: "😊", label: "Healthy" },
      { emoji: "🤒", label: "Slightly Unwell" },
      { emoji: "🤕", label: "In Pain" },
      { emoji: "😷", label: "Very Sick" },
      { emoji: "🥱", label: "Exhausted" },
      { emoji: "😰", label: "Worried" },
  ];

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          recognitionRef.current = new SpeechRecognition();
          recognitionRef.current.continuous = false;
          recognitionRef.current.interimResults = false;
          recognitionRef.current.lang = 'en-US';

          recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setChatInput(transcript);
          };

          recognitionRef.current.onerror = (event: any) => {
            if (event.error !== 'no-speech' && event.error !== 'aborted') {
                console.error('Speech recognition error:', event.error);
                toast({ variant: "destructive", title: "Voice Error", description: "Could not start voice recognition. Please check microphone permissions." });
            }
            setIsRecording(false);
          };

          recognitionRef.current.onend = () => {
            setIsRecording(false);
          };
        }
    }
  }, [toast]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
        toast({
          variant: "destructive",
          title: "Not Supported",
          description: "Voice recognition is not supported in your browser.",
        });
        return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    setIsRecording(!isRecording);
  };


  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: "destructive",
          title: "Image too large",
          description: "Please upload an image smaller than 4MB.",
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setImageDataUri(dataUri);
        setImagePreview(URL.createObjectURL(file));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setImagePreview(null);
    setImageDataUri(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  const handleGenerateCheckup = async () => {
    if (remaining <= 0 && !isPro) return;
    
    setIsLoading(true);
    setAiResponse(null);
    try {
      const response = await smartHealthCheckup({
        symptomsInput,
        feelingEmoji,
        userLocation: location || undefined,
        userId: user?.uid,
        photoDataUri: imageDataUri || undefined,
      });
      setAiResponse(response);
    } catch (e) {
      console.error(e);
       toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not get AI analysis. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendChatMessage = async () => {
    if ((!chatInput.trim() && !imagePreview) || (remaining <= 0 && !isPro)) return;

    const userMessage: Message = { 
        id: `user-${Date.now()}`, 
        text: chatInput, 
        sender: 'user', 
        name: user?.displayName,
        avatar: user?.photoURL,
        imagePreview: imagePreview,
    };
    setMessages(prev => [...prev, userMessage]);
    
    const currentSymptoms = chatInput;
    const currentImageDataUri = imageDataUri;

    setChatInput("");
    removePhoto();

    setIsLoading(true);

    try {
        const response = await smartHealthCheckup({
            symptomsInput: currentSymptoms,
            userLocation: location || undefined,
            userId: user?.uid,
            photoDataUri: currentImageDataUri || undefined,
        });

        const aiResponseMessage: Message = {
            id: `ai-${Date.now()}`,
            text: <AIResponseCard response={response} />,
            sender: 'ai',
            name: "Dr. MatieAI™",
            avatar: "/favicon-180x180.png"
        };
        
        setMessages(prev => [...prev, aiResponseMessage]);

    } catch (e) {
        console.error(e);
        const errorMessage: Message = {
            id: `ai-error-${Date.now()}`,
            text: "Sorry, I encountered an error. Please try again.",
            sender: 'ai',
            name: "Dr. MatieAI™",
            avatar: "/favicon-180x180.png"
        };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  };
  
  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    if (user && firestore) {
        const checkupsCol = collection(firestore, 'checkups');
        const q = query(checkupsCol, where("userId", "==", user.uid), orderBy("createdAt", "desc"));
        
        unsubscribe = onSnapshot(q, (snapshot) => {
            const history: HistoryItem[] = snapshot.docs.map(doc => {
                const data = doc.data();
                const createdAt = data.createdAt as any;
                let dateStr = "Just now";
                if (createdAt && typeof createdAt.toDate === 'function') {
                    dateStr = createdAt.toDate().toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
                }
                
                return {
                    id: doc.id,
                    symptoms: data.symptoms,
                    risk: data.riskLevel,
                    date: dateStr,
                };
            });
            setSymptomHistory(history);
        }, (error) => {
            console.error("Error fetching symptom history:", error);
        });
    } else {
        setSymptomHistory([]);
    }
    return () => unsubscribe && unsubscribe();
  }, [user, firestore]);

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-background">
      {interfaceMode === 'chat' ? 
        <ChatView 
            messages={messages}
            user={user}
            chatInput={chatInput}
            setChatInput={setChatInput}
            isLoading={isLoading}
            isRecording={isRecording}
            toggleRecording={toggleRecording}
            handleSendChatMessage={handleSendChatMessage}
            onSwitchMode={() => setInterfaceMode('form')}
            fileInputRef={fileInputRef}
            handlePhotoUpload={handlePhotoUpload}
            removePhoto={removePhoto}
            imagePreview={imagePreview}
            isPro={isPro}
            remaining={remaining}
        /> : 
        <FormView 
            feelings={feelings}
            feelingEmoji={feelingEmoji}
            setFeelingEmoji={setFeelingEmoji}
            symptomsInput={symptomsInput}
            setSymptomsInput={setSymptomsInput}
            fileInputRef={fileInputRef}
            handlePhotoUpload={handlePhotoUpload}
            imagePreview={imagePreview}
            removePhoto={removePhoto}
            handleGenerateCheckup={handleGenerateCheckup}
            isLoading={isLoading}
            aiResponse={aiResponse}
            symptomHistory={symptomHistory}
            onSwitchMode={() => setInterfaceMode('chat')}
            isPro={isPro}
            remaining={remaining}
        />}
    </div>
  );
}

export default dynamic(() => Promise.resolve(SmartHealthCheckupPage), { ssr: false });
