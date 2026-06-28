"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { getRiskPreview } from "@/lib/actions";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function RiskRadarPreview() {
  const [assessment, setAssessment] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAssessment() {
      try {
        const result = await getRiskPreview();
        setAssessment(result.riskAssessment);
      } catch (error) {
        console.error("Error fetching risk preview:", error);
        setAssessment("Could not generate risk assessment preview at this time.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchAssessment();
  }, []);

  return (
    <section className="w-full py-16 sm:py-24 bg-card">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">Proactive Risk Detection</h2>
          <p className="max-w-[700px] text-muted-foreground md:text-xl">
            Our AI analyzes your health data to identify potential risks before they become problems.
          </p>
        </div>
        <Card className="max-w-3xl mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="text-primary" />
              <span>Risk Radar Preview</span>
            </CardTitle>
            <CardDescription>Based on sample data, here's a preview of the insights you could get.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="font-medium">AI-Generated Assessment:</p>
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground p-4 bg-secondary rounded-lg border">{assessment}</p>
              )}
            </div>
            <Textarea placeholder="Connect your health data to get a personalized assessment." disabled />
            <Button disabled className="w-full transition-all duration-300">Generate My Risk Report</Button>
             <Alert>
              <AlertTitle>Feature Locked</AlertTitle>
              <AlertDescription>
                Please sign up or log in to use the Risk Radar.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
