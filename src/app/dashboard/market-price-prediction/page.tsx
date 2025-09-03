
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, TrendingUp, ArrowUp, ArrowDown, Minus, User } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";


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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

const formSchema = z.object({
  crop: z.string().min(2, { message: "Crop name is required." }),
  market: z.string().min(2, { message: "Market name is required." }),
  timeframe: z.string().min(2, { message: "Timeframe is required." }),
  historicalPriceData: z.string().min(10, { message: "Please provide some historical price data." }),
});

const TrendIndicator = ({ trend }: { trend: 'up' | 'down' | 'stable' | undefined }) => {
    if (trend === "up") return <span className="flex items-center text-green-600"><ArrowUp className="mr-1 h-4 w-4" /> UP</span>;
    if (trend === "down") return <span className="flex items-center text-destructive"><ArrowDown className="mr-1 h-4 w-4" /> DOWN</span>;
    if (trend === "stable") return <span className="flex items-center text-muted-foreground"><Minus className="mr-1 h-4 w-4" /> STABLE</span>;
    return null;
};

// NOTE: In a real application, you'd parse the user's historical data
// or fetch it from an API to create a proper data series for the chart.
// For this prototype, we'll generate some illustrative mock data.
const generateMockChartData = (predictedPrice: string, trend: string) => {
    const price = parseFloat(predictedPrice.replace(/[^0-9.-]+/g,""));
    const data = [
        { month: "Jan", price: price * 0.9, forecast: false },
        { month: "Feb", price: price * 0.95, forecast: false },
        { month: "Mar", price: price * 0.92, forecast: false },
        { month: "Apr", price: price * 1.0, forecast: false },
    ];
    let forecastPrice;
    if (trend === 'up') {
        forecastPrice = price * 1.1;
    } else if (trend === 'down') {
        forecastPrice = price * 0.9;
    } else {
        forecastPrice = price;
    }
    // Add a null point to create a break in the line
    data.push({ month: "Apr", price: data[data.length - 1].price, forecast: true });
    data.push({ month: "May (Forecast)", price: forecastPrice, forecast: true });
    return data;
}

const PriceChart = ({ data }: { data: any[] }) => {
    return (
        <div className="w-full h-48 mt-4">
             <ChartContainer config={{
                price: {
                    label: "Price (₹)",
                    color: "hsl(var(--primary))",
                },
                forecast: {
                    label: "Forecast",
                    color: "hsl(var(--destructive))",
                }
                }} className="h-full w-full">
                <LineChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 20,
                        left: -10,
                        bottom: 0,
                    }}
                >
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={12}/>
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} domain={['dataMin - 100', 'dataMax + 100']} />
                     <Tooltip cursor={true} content={<ChartTooltipContent indicator="line" />} />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="price"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={true}
                        name="Historical Price"
                        connectNulls={false}
                    />
                     <Line
                        type="monotone"
                        dataKey={(d) => d.forecast ? d.price : null}
                        stroke="hsl(var(--destructive))"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={true}
                        name="Forecast"
                    />
                </LineChart>
            </ChartContainer>
        </div>
    );
};


export default function MarketPricePredictionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MarketPricePredictionOutput | null>(null);
  const [lastRequest, setLastRequest] = useState<z.infer<typeof formSchema> | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "Wheat",
      market: "Ludhiana Mandi",
      timeframe: "next 2 weeks",
      historicalPriceData: "Last week average was ₹2,200/q. Two weeks ago it was ₹2,150/q. The government just announced a new MSP.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    setLastRequest(values);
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
  
  const mockChartData = result ? generateMockChartData(result.predictedPrice, result.trend) : [];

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
      
      <div className="space-y-4">
        {loading && (
          <div className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
                <Bot className="h-16 w-16 text-primary animate-bounce" />
                <p className="mt-4 text-lg font-medium">Analyzing market trends...</p>
                <p className="text-sm text-muted-foreground">Our AI is preparing your price forecast.</p>
          </div>
        )}
        {result && lastRequest && (
          <div className="space-y-4 rounded-lg bg-muted/50 p-4">
              {/* User message */}
              <div className="flex items-start gap-3 justify-end">
                  <div className="rounded-lg bg-primary text-primary-foreground p-3 max-w-sm">
                      <p className="font-semibold">My Price Prediction Request</p>
                      <p className="text-sm">Crop: {lastRequest.crop}</p>
                      <p className="text-sm">Market: {lastRequest.market}</p>
                      <p className="text-sm">Timeframe: {lastRequest.timeframe}</p>
                  </div>
                  <Avatar>
                      <AvatarFallback>
                          <User />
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
                  <div className="rounded-lg bg-background border p-3 w-full max-w-md space-y-3">
                      <div>
                          <p className="font-semibold text-primary">AI Price Forecast</p>
                          <p className="text-xl font-bold">{result.predictedPrice}</p>
                      </div>
                       <div className="grid grid-cols-2 gap-2">
                            <div>
                                <p className="font-semibold text-primary">Trend</p>
                                <div className="text-lg font-bold">
                                    <TrendIndicator trend={result.trend} />
                                </div>
                            </div>
                        </div>
                         <div>
                          <p className="font-semibold text-primary">Price Trend Graph</p>
                           <PriceChart data={mockChartData} />
                      </div>
                      <div>
                          <p className="font-semibold text-primary">Analysis</p>
                          <p className="text-sm whitespace-pre-wrap">{result.analysis}</p>
                      </div>
                  </div>
              </div>
          </div>
        )}
      </div>
    </div>
  );
}

    