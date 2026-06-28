"use client";

import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getRiskBuddyAdvice } from "@/lib/actions";
import type { RiskBuddyOutput } from "@/lib/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, Shield, Search, Activity, CheckSquare, Eye, Info } from "lucide-react";
import Markdown from "react-markdown";
import Link from "next/link";

const riskManagementSteps = [
    {
        icon: <Search className="w-6 h-6 text-primary" />,
        title: "1. Identify the Hazard",
        description: "Recognize what could potentially cause harm or lead to a negative outcome in a situation."
    },
    {
        icon: <Activity className="w-6 h-6 text-primary" />,
        title: "2. Assess the Risk",
        description: "Evaluate how likely the harm is to occur and how severe the consequences could be."
    },
    {
        icon: <CheckSquare className="w-6 h-6 text-primary" />,
        title: "3. Control the Risk",
        description: "Implement measures to eliminate or reduce the likelihood or severity of the potential harm."
    },
    {
        icon: <Eye className="w-6 h-6 text-primary" />,
        title: "4. Review and Monitor",
        description: "Continuously check if your control measures are working and if any new risks have emerged."
    }
];

export function RiskBuddyPreview() {
  const [age, setAge] = useState<string>("");
  const [riskInput, setRiskInput] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<RiskBuddyOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [ageError, setAgeError] = useState<string>("");

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAge = e.target.value;
    setAge(newAge);
    const ageNum = Number(newAge);
    if (newAge === "" || (Number.isInteger(ageNum) && ageNum >= 1 && ageNum <= 120)) {
      setAgeError("");
    } else {
      setAgeError("Please enter a valid age (1-120).");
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
      const response = await getRiskBuddyAdvice({ age: Number(age), riskInput });
      setAiResponse(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="risk-buddy" className="w-full py-16 sm:py-24 bg-secondary/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="outline">AI-Powered Advice</Badge>
            <h2 className="text-4xl font-bold tracking-tighter font-headline">
              Risk Buddy™
            </h2>
            <p className="text-muted-foreground md:text-lg">
              Life’s risks, big or small—get advice and tools just for you. Your data is private and secure.
            </p>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="age" className="font-medium text-sm">How old are you?</label>
                <Input
                  id="age"
                  type="number"
                  value={age}
                  onChange={handleAgeChange}
                  placeholder="e.g., 25"
                  min="1"
                  max="120"
                  className="bg-card"
                />
                {ageError && <p className="text-sm text-destructive">{ageError}</p>}
              </div>
              <div className="space-y-2">
                <label htmlFor="risk-input" className="font-medium text-sm">
                  What risk or concern do you need advice on?
                </label>
                <Textarea
                  id="risk-input"
                  placeholder="Type any situation, question, or concern…"
                  className="h-32 bg-card"
                  value={riskInput}
                  onChange={(e) => setRiskInput(e.target.value)}
                />
              </div>
            </div>
            <Button size="lg" onClick={handleGetAdvice} disabled={isLoading || !isAgeValid() || !riskInput.trim()}>
              {isLoading ? "Getting Advice..." : "Get Advice"}
              <Sparkles className="ml-2" />
            </Button>
            
            <Alert className="bg-primary/5 border-primary/20">
                <Info className="h-4 w-4 text-primary" />
                <AlertTitle className="text-xs font-bold uppercase tracking-wider text-primary">Pro Tip</AlertTitle>
                <AlertDescription className="text-sm">
                    Log in to your <Link href="/dashboard" className="font-bold underline">Dashboard</Link> to save your advice and access premium features.
                </AlertDescription>
            </Alert>
          </div>
          <div className="flex flex-col items-center justify-center space-y-4">
            {isLoading ? (
              <Card className="w-full">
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
            ) : aiResponse ? (
              <Card id="adviceBox" className="w-full">
                <CardHeader>
                  <CardTitle>🛡️ Here is Your Advice</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-6 max-h-[450px] overflow-y-auto">
                  <div className="prose prose-sm max-w-none text-foreground dark:prose-invert">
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
            ) : (
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>The 4 Steps of Risk Management</CardTitle>
                        <CardDescription>A simple guide to making safer decisions.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {riskManagementSteps.map(step => (
                            <div key={step.title} className="flex items-start gap-4 p-3 bg-card rounded-lg">
                                {step.icon}
                                <div>
                                    <h4 className="font-semibold">{step.title}</h4>
                                    <p className="text-sm text-muted-foreground">{step.description}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
            {!aiResponse && !isLoading && (
              <p className="text-muted-foreground text-sm text-center">
                Your personalized advice will appear here after you ask a question.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
