"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot } from "lucide-react";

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
import { getCropRecommendation, type CropRecommendationOutput } from "@/ai/flows/crop-recommendation-from-soil-and-weather-data";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  location: z.string().min(2, { message: "Location is required." }),
  soilData: z.string().min(10, { message: "Please provide some soil data." }),
  weatherConditions: z.string().min(10, { message: "Please describe the weather." }),
  cropHistory: z.string().min(5, { message: "Please provide crop history." }),
});

export default function CropAdvisoryPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropRecommendationOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      soilData: "e.g., pH 6.5, Nitrogen: low, Potassium: medium, Sandy loam",
      weatherConditions: "e.g., Tropical, 25-35°C, high humidity, monsoon season",
      cropHistory: "e.g., Rice, Wheat, Sugarcane in the last 3 years",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const recommendation = await getCropRecommendation(values);
      setResult(recommendation);
    } catch (error) {
      console.error("Error getting crop recommendation:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem getting your recommendation.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Crop Advisory</CardTitle>
          <CardDescription>Get AI-powered crop recommendations based on your farm's data.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                name="weatherConditions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weather Conditions</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cropHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop History</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Get Recommendation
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
                <p className="mt-4 text-lg font-medium">Analyzing your data...</p>
                <p className="text-sm text-muted-foreground">Our AI is finding the best crops for you.</p>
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
                    <h3 className="font-semibold text-lg">Recommended Crops</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.recommendedCrops}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Reasoning</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.reasoning}</p>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
