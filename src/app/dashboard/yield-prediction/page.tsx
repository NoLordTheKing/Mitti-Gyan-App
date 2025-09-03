"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, LineChart } from "lucide-react";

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
import { predictYield, type YieldPredictionOutput } from "@/ai/flows/yield-prediction-flow";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

const formSchema = z.object({
  cropType: z.string().min(2, { message: "Crop type is required." }),
  location: z.string().min(2, { message: "Location is required." }),
  historicalData: z.string().min(10, { message: "Please provide some historical data." }),
  realTimeData: z.string().min(10, { message: "Please describe real-time conditions." }),
});

export default function YieldPredictionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<YieldPredictionOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: "e.g., Wheat",
      location: "e.g., Punjab, India",
      historicalData: "e.g., Last 5 years average yield was 45 quintals/acre. Max was 50, min was 40.",
      realTimeData: "e.g., Current season: good monsoon, soil moisture is optimal, no major pest attacks reported.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const prediction = await predictYield(values);
      setResult(prediction);
    } catch (error) {
      console.error("Error getting yield prediction:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem getting your prediction.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Yield Prediction</CardTitle>
          <CardDescription>Predict crop yield with AI based on historical and real-time data.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              <FormField
                control={form.control}
                name="historicalData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Historical Data</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="realTimeData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Real-time Data</FormLabel>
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
                  <LineChart className="mr-2 h-4 w-4" />
                )}
                Predict Yield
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
                <p className="mt-4 text-lg font-medium">Forecasting yield...</p>
                <p className="text-sm text-muted-foreground">Our AI is crunching the numbers for your harvest.</p>
            </CardContent>
          </Card>
        )}
        {result && (
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent" />
                    <CardTitle>AI Yield Forecast</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <h3 className="font-semibold text-lg">Predicted Yield</h3>
                    <p className="text-muted-foreground text-xl font-bold">{result.predictedYield}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Confidence</h3>
                     <div className="flex items-center gap-2">
                        <Progress value={result.confidence * 100} className="w-[60%]" />
                        <span className="font-mono text-sm">{(result.confidence * 100).toFixed(0)}%</span>
                    </div>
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
