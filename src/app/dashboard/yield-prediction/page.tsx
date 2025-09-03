
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, LineChart, User } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

const formSchema = z.object({
  cropType: z.string().min(2, { message: "Crop type is required." }),
  location: z.string().min(2, { message: "Location is required." }),
  historicalData: z.string().min(10, { message: "Please provide some historical data." }),
  realTimeData: z.string().min(10, { message: "Please describe real-time conditions." }),
});

export default function YieldPredictionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<YieldPredictionOutput | null>(null);
  const [lastRequest, setLastRequest] = useState<z.infer<typeof formSchema> | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: "",
      location: "",
      historicalData: "",
      realTimeData: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    setLastRequest(values);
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

  const chartData = result ? [
    { name: "Yield Improvement", value: result.expectedYieldImprovement, fill: "hsl(var(--primary))" },
  ] : [];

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
                      <Textarea placeholder="e.g., Last 5 years average yield was 45 quintals/acre. Max was 50, min was 40." {...field} />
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
                      <Textarea placeholder="e.g., Current season: good monsoon, soil moisture is optimal, no major pest attacks reported." {...field} />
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
      
      <div className="space-y-4">
        {loading && (
          <div className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
              <Bot className="h-16 w-16 text-primary animate-bounce" />
              <p className="mt-4 text-lg font-medium">Forecasting yield...</p>
              <p className="text-sm text-muted-foreground">Our AI is crunching the numbers for your harvest.</p>
          </div>
        )}
        {result && lastRequest && (
           <div className="space-y-4 rounded-lg bg-muted/50 p-4">
            {/* User message */}
            <div className="flex items-start gap-3 justify-end">
              <div className="rounded-lg bg-primary text-primary-foreground p-3 max-w-sm">
                <p className="font-semibold">My Yield Prediction Request</p>
                <p className="text-sm">Crop: {lastRequest.cropType}</p>
                <p className="text-sm">Location: {lastRequest.location}</p>
              </div>
              <Avatar>
                <AvatarFallback>
                  <User/>
                </AvatarFallback>
              </Avatar>
            </div>

            {/* AI message */}
            <div className="flex items-start gap-3">
               <Avatar>
                <AvatarFallback>
                  <Bot />
                </AvatarFallback>
              </Avatar>
              <div className="rounded-lg bg-background border p-3 max-w-sm space-y-3">
                 <div>
                    <p className="font-semibold text-primary">Predicted Yield</p>
                    <p className="text-xl font-bold">{result.predictedYield}</p>
                </div>
                 {result.expectedYieldImprovement > 0 && (
                  <div>
                    <p className="font-semibold text-primary">Expected Yield Improvement</p>
                     <ChartContainer config={{
                        improvement: {
                          label: "Improvement",
                          color: "hsl(var(--chart-1))",
                        },
                      }} className="h-[100px] w-full">
                        <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ left: 0, right: 0, top: 10, bottom: 10 }}>
                           <XAxis type="number" dataKey="value" hide={true} domain={[0, 'dataMax + 5']} />
                           <YAxis type="category" dataKey="name" hide={true} />
                           <Tooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                           <Bar dataKey="value" layout="vertical" radius={5}>
                              {chartData.map((entry, index) => (
                                <text key={`label-${index}`} x={10} y={index * 25 + 18} textAnchor="start" fill="hsl(var(--primary-foreground))" fontSize={12}>
                                  {entry.value}%
                                </text>
                              ))}
                           </Bar>
                        </BarChart>
                      </ChartContainer>
                  </div>
                 )}
                <div>
                    <p className="font-semibold text-primary">Confidence</p>
                     <div className="flex items-center gap-2">
                        <Progress value={result.confidence * 100} className="w-[60%]" />
                        <span className="font-mono text-sm">{(result.confidence * 100).toFixed(0)}%</span>
                    </div>
                </div>
                <div>
                    <p className="font-semibold text-primary">Why this prediction?</p>
                    <p className="text-sm whitespace-pre-wrap">{result.reasoning}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
