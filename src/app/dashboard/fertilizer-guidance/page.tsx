"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, FlaskConical } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getFertilizerGuidance, type FertilizerGuidanceOutput } from "@/ai/flows/fertilizer-guidance-from-soil-data";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  soilData: z.string().min(10, { message: "Please provide some soil data." }),
  cropType: z.string().min(2, { message: "Crop type is required." }),
  location: z.string().min(2, { message: "Location is required." }),
});

export default function FertilizerGuidancePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FertilizerGuidanceOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      soilData: "e.g., pH 7.2, Nitrogen: high, Phosphorus: low, Clay soil",
      cropType: "e.g., Maize",
      location: "e.g., Haryana, India",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const guidance = await getFertilizerGuidance(values);
      setResult(guidance);
    } catch (error) {
      console.error("Error getting fertilizer guidance:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem getting your guidance.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Fertilizer Guidance</CardTitle>
          <CardDescription>Get AI-powered fertilizer recommendations for your crops.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="soilData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Data</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cropType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Wheat, Rice, Cotton" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Punjab, India" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FlaskConical className="mr-2 h-4 w-4" />
                )}
                Get Guidance
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        {loading && (
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
                <Bot className="h-16 w-16 text-primary animate-bounce" />
                <p className="mt-4 text-lg font-medium">Calculating nutrient needs...</p>
                <p className="text-sm text-muted-foreground">Our AI is preparing your fertilizer plan.</p>
            </CardContent>
          </Card>
        )}
        {result && (
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent" />
                    <CardTitle>AI Recommendation</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <h3 className="font-semibold text-lg">Fertilizer Recommendation</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.fertilizerRecommendation}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Application Instructions</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.applicationInstructions}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Expected Benefits</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.expectedBenefits}</p>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
