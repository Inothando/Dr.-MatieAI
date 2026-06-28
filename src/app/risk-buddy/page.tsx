
"use client";

import dynamic from 'next/dynamic';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskBuddyAdvice } from "@/ai/flows/risk-buddy-flow";
import type { RiskBuddyOutput } from "@/ai/flows/risk-buddy-flow";
import { Shield, Sparkles, Phone, AlertTriangle, Siren, Brain, Info, Heart, ChevronRight } from "lucide-react";
import Markdown from "react-markdown";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';
import { useLocation } from '@/context/location-provider';


const emergencyContacts = [
  { name: "National Emergency", number: "10177", tel: "10177", icon: <Siren className="w-5 h-5"/>, description: "General emergency line." },
  { name: "Police (SAPS)", number: "10111", tel: "10111", icon: <AlertTriangle className="w-5 h-5"/>, description: "Police and crime-related emergencies." },
  { name: "Ambulance / Fire", number: "10177", tel: "10177", icon: <Siren className="w-5 h-5"/>, description: "Medical and fire emergencies." },
  { name: "GBV Command Centre", number: "0800 428 428", tel: "0800428428", icon: <Heart className="w-5 h-5"/>, description: "24/7 support for Gender-Based Violence." },
  { name: "Poison Information", number: "0861 555 777", tel: "0861555777", icon: <Info className="w-5 h-5"/>, description: "For poison-related incidents." },
  { name: "SADAG Suicide Helpline", number: "0800 567 567", tel: "0800567567", icon: <Brain className="w-5 h-5"/>, description: "24/7 suicide crisis support." },
];

const safetyGuides = [
  {
    title: "Signs You Should Not Ignore",
    content: "Seek immediate medical attention if you experience any of the following: Chest pain, especially if it radiates to your arm, jaw, or back. Difficulty breathing or shortness of breath. Sudden confusion, weakness, or numbness on one side of your body. Severe headache, often described as 'the worst headache of your life'. Fainting or loss of consciousness. Severe abdominal pain."
  },
  {
    title: "What to Do While Waiting for an Ambulance",
    content: "1. **Stay Calm:** Keep the patient calm and comfortable. \n2. **Don't Move Them:** Unless they are in immediate danger, do not move someone with a suspected neck or back injury. \n3. **Unlock the Door:** Make sure emergency services can get in easily. \n4. **Gather Information:** Collect any medications the person is taking and be ready to describe what happened."
  },
  {
    title: "How to Help Someone Having a Seizure",
    content: "1. **Stay with them:** Do not leave the person alone. \n2. **Keep them safe:** Move sharp objects away. If they are standing, gently guide them to the floor. \n3. **Cushion their head:** Place something soft under their head. \n4. **Turn them on their side:** This helps them breathe. Do NOT put anything in their mouth. \n5. **Time the seizure:** If it lasts longer than 5 minutes, call an ambulance."
  },
  {
    title: "Basic CPR Instructions (Hands-Only)",
    content: "For adults and teens: \n1. **Call for help:** Call your local emergency number. \n2. **Check for breathing:** If the person is not breathing, begin chest compressions. \n3. **Push hard and fast:** Place your hands, one on top of the other, in the center of the chest. Use your body weight to push hard and fast at a rate of 100 to 120 compressions per minute. \n4. **Continue until help arrives:** Don't stop until medical professionals take over."
  },
  {
    title: "Getting Help for Gender-Based Violence (GBV)",
    content: "If you or someone you know is experiencing GBV, you are not alone and help is available. \n1. **Reach Out:** Call the GBV Command Centre at 0800 428 428. It's a 24/7, free-of-charge helpline. \n2. **Find a Safe Place:** If you are in immediate danger, try to get to a safe place. This could be a friend's house, a family member's home, or a police station. \n3. **Preserve Evidence:** If you have been physically or sexually assaulted, try not to wash or change your clothes before seeking medical help. This can help preserve evidence. \n4. **Seek Medical Attention:** Go to the nearest healthcare facility or Thuthuzela Care Centre for medical assistance and a forensic examination. \n5. **Report to the Police:** You can report the incident at any police station. They are required to help you. \nRemember, your safety is the priority. These services are confidential and are there to support you."
  },
  {
    title: "Finding Safe Abortion Care",
    content: "In South Africa, abortion is legal and you have the right to a safe and legal procedure. Avoid illegal or 'backstreet' providers as they can cause serious harm or death. \n1. **Know the Law:** The Choice on Termination of Pregnancy Act allows for abortion on request up to 12 weeks of pregnancy. Between 13 and 20 weeks, it is available under specific conditions. \n2. **Find a Legal Provider:** You can get a safe abortion at designated government hospitals, public clinics, and accredited private clinics (like those run by Marie Stopes or Bpas). \n3. **What to Expect:** A legal procedure is performed by a qualified healthcare provider in a safe, clean environment. They will explain the process and provide counseling. \n4. **Free Services:** Abortions are free at government facilities. \n5. **Confidentiality:** Your decision is confidential. You do not need consent from a partner or parent if you are old enough to consent to medical treatment. \nFor more information and to find a provider, you can contact Marie Stopes South Africa or search for a designated public facility in your area."
  }
];

const RiskBuddyPage = () => {
  const [age, setAge] = useState<string>("");
  const [ageError, setAgeError] = useState<string>("");
  const [riskInput, setRiskInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<RiskBuddyOutput | null>(null);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const { location } = useLocation();
  
  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAge = e.target.value;
    setAge(newAge);
    const ageNum = Number(newAge);
    if (newAge === "" || (Number.isInteger(ageNum) && ageNum >= 1 && ageNum <= 120)) {
      setAgeError("");
    } else {
      setAgeError("Please enter a valid age (1-120) to continue.");
    }
  };

  const isAgeValid = () => {
    const ageNum = Number(age);
    return age !== "" && Number.isInteger(ageNum) && ageNum >= 1 && ageNum <= 120;
  };

  const handleGetAdvice = async () => {
    if (!isAgeValid()) {
      setAgeError("Please enter a valid age to continue.");
      return;
    }
    if (!riskInput.trim()) {
      return;
    }

    setIsLoading(true);
    setAiResponse(null);

    try {
      const response = await getRiskBuddyAdvice({ 
        age: Number(age), 
        riskInput,
        userLocation: location || undefined
      });
      setAiResponse(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <div className="text-center space-y-4 mb-12">
          <Shield className="w-16 h-16 mx-auto text-primary" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
            Risk Buddy™ & Safety Hub
          </h1>
          <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">
            Get AI-powered advice for any concern and access critical safety resources.
          </p>
        </div>

        <Tabs defaultValue="advisor" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-card/80 backdrop-blur-sm">
            <TabsTrigger value="advisor">Risk Advisor</TabsTrigger>
            <TabsTrigger value="emergency">Emergency Hub</TabsTrigger>
            <TabsTrigger value="guides">Safety Guides</TabsTrigger>
          </TabsList>

          <TabsContent value="advisor" className="mt-6">
            <div className="space-y-8">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="ageInput" className="font-medium">How old are you?</label>
                    <p className="text-sm text-muted-foreground">Enter your age so we can give advice tailored to you.</p>
                    <Input
                      id="ageInput"
                      type="number"
                      value={age}
                      onChange={handleAgeChange}
                      placeholder="e.g., 25"
                      min="1"
                      max="120"
                      className={cn(isTooltipOpen && 'animate-green-glow')}
                    />
                    {ageError && <p className="text-sm text-destructive">{ageError}</p>}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="riskInput" className="font-medium">What risk or concern do you want advice on?</label>
                    <TooltipProvider>
                      <Tooltip open={isTooltipOpen} onOpenChange={setIsTooltipOpen}>
                        <TooltipTrigger 
                          asChild
                          onMouseEnter={() => { if (!isAgeValid()) setIsTooltipOpen(true); }}
                          onMouseLeave={() => setIsTooltipOpen(false)}
                          onClick={() => { if (!isAgeValid()) setIsTooltipOpen(true); }}
                        >
                          <div className="relative">
                             <Textarea
                              id="riskInput"
                              value={riskInput}
                              onChange={(e) => setRiskInput(e.target.value)}
                              placeholder="Type any situation, question, or concern…"
                              className="min-h-[100px]"
                              disabled={!isAgeValid()}
                            />
                          </div>
                        </TooltipTrigger>
                         {!isAgeValid() && (
                          <TooltipContent className="bg-white text-green-700 font-semibold text-base p-3 rounded-lg shadow-lg border-green-200">
                            <p>Please enter your age first.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                  </div>

                  <Button
                    onClick={handleGetAdvice}
                    disabled={isLoading || !isAgeValid() || !riskInput.trim()}
                    className="w-full"
                  >
                    {isLoading ? "Getting Advice..." : "Get Advice"}
                    {!isLoading && <Sparkles className="ml-2" />}
                  </Button>
                </CardContent>
              </Card>

              {isLoading && (
                <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>🛡️ Generating Your Advice...</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 p-6">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-full mt-4" />
                  </CardContent>
                </Card>
              )}

              {aiResponse && (
                <Card id="adviceBox" className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>🛡️ Here is Your Advice</CardTitle>
                    <CardDescription>Based on your age ({age}) and concern.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 p-6">
                    <div className="prose prose-base max-w-none text-foreground dark:prose-invert">
                      <Markdown>{aiResponse.advice}</Markdown>
                    </div>
                    {aiResponse.references?.law && (
                      <Alert>
                        <AlertTitle>⚠️ Note: South African Law</AlertTitle>
                        <AlertDescription>{aiResponse.references.law}</AlertDescription>
                      </Alert>
                    )}
                    {aiResponse.references?.study && (
                      <Alert variant="default">
                        <AlertTitle>🔬 Study Reference</AlertTitle>
                        <AlertDescription>{aiResponse.references.study}</AlertDescription>
                      </Alert>
                    )}
                    {aiResponse.encouragement && (
                      <Alert variant="default" className="bg-primary/10 border-primary/20">
                        <AlertTitle>💡 Explore More</AlertTitle>
                        <AlertDescription>{aiResponse.encouragement}</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="emergency" className="mt-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2"><Phone /> South African Emergency Numbers</CardTitle>
                      <CardDescription>Tap a number to call. Use these services for genuine emergencies only.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                      {emergencyContacts.map(contact => (
                          <Button asChild key={contact.name} variant="outline" className="w-full h-auto justify-start p-4 text-left">
                              <a href={`tel:${contact.tel}`}>
                                  <div className="flex items-center gap-4 w-full">
                                      <div className="text-primary">{contact.icon}</div>
                                      <div className="flex-grow">
                                          <p className="font-bold">{contact.name}</p>
                                          <p className="text-sm text-muted-foreground">{contact.description}</p>
                                      </div>
                                      <div className="flex items-center gap-2 text-base sm:text-lg font-semibold text-primary">
                                          {contact.number}
                                          <ChevronRight className="w-5 h-5" />
                                      </div>
                                  </div>
                              </a>
                          </Button>
                      ))}
                  </CardContent>
              </Card>
          </TabsContent>

          <TabsContent value="guides" className="mt-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                      <CardTitle>Quick Safety Guides</CardTitle>
                      <CardDescription>Essential information for common emergency situations. Not a substitute for professional medical advice.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Accordion type="single" collapsible className="w-full">
                          {safetyGuides.map((guide) => (
                              <AccordionItem key={guide.title} value={guide.title}>
                                  <AccordionTrigger className="text-base sm:text-lg font-semibold text-left">{guide.title}</AccordionTrigger>
                                  <AccordionContent className="text-sm sm:text-base text-muted-foreground whitespace-pre-line">
                                      {guide.content}
                                  </AccordionContent>
                              </AccordionItem>
                          ))}
                      </Accordion>
                  </CardContent>
              </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

export default dynamic(() => Promise.resolve(RiskBuddyPage), { ssr: false });
