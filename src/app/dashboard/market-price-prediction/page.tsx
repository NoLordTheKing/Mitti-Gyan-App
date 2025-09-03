"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, TrendingUp, ArrowUp, ArrowDown, Minus } from "lucide-react";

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
import { predictMarketPrice, type MarketPricePredictionOutput } from "@/ai/flows/market-price-prediction-flow";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  crop: z.string().min(2, { message: "Crop name is required." }),
  market: z.string().min(2, { message: "Market name is required." }),
  timeframe: z.string().min(2, { message: "Timeframe is required." }),
  historicalPriceData: z.string().min(10, { message: "Please provide some historical price data." }),
});

export default function MarketPricePredictionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MarketPricePredictionOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "",
      market: "",
      timeframe: "",
      historicalPriceData: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const prediction = await predictMarketPrice(values);
      setResult(prediction);
    } catch (error) {
      console.error("Error getting market price prediction:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem getting your price prediction.",
      });
    } finally {
      setLoading(false);
    }
  }

  const TrendIndicator = ({ trend }: { trend: string | undefined }) => {
    if (trend === "up") return <span className="flex items-center text-green-600"><ArrowUp className="mr-1 h-4 w-4" /> UP</span>;
    if (trend === "down") return <span className="flex items-center text-destructive"><ArrowDown className="mr-1 h-4 w-4" /> DOWN</span>;
    if (trend === "stable") return <span className="flex items-center text-muted-foreground"><Minus className="mr-1 h-4 w-4" /> STABLE</span>;
    return null;
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Market Price Prediction</CardTitle>
          <CardDescription>Forecast crop prices in your local markets using AI.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="crop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Tomato, Wheat" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="market"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Market</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., APMC Nashik" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeframe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prediction Timeframe</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., next month" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="historicalPriceData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Historical Price Data & Context</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Last month: ₹1800/q. Last year same time: ₹1500/q. Recent government policy change on exports." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <TrendingUp className="mr-2 h-4 w-4" />
                )}
                Predict Price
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
                <p className="mt-4 text-lg font-medium">Analyzing market trends...</p>
                <p className="text-sm text-muted-foreground">Our AI is preparing your price forecast.</p>
            </CardContent>
          </Card>
        )}
        {result && (
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent" />
                    <CardTitle>AI Price Forecast</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <h3 className="font-semibold text-lg">Predicted Price Range</h3>
                    <p className="text-muted-foreground text-xl font-bold">{result.predictedPrice}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Predicted Trend</h3>
                    <div className="text-lg font-bold">
                      <TrendIndicator trend={result.trend} />
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Analysis</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.analysis}</p>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
