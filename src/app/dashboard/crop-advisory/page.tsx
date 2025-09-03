
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, ChevronDown, MapPin, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";


const formSchema = z.object({
  location: z.string().min(2, { message: "Location is required." }),
  soilPh: z.number().min(0).max(14),
  nitrogen: z.number().min(0).max(100),
  phosphorus: z.number().min(0).max(100),
  potassium: z.number().min(0).max(100),
  soilType: z.string().min(1, { message: "Soil type is required." }),
  cropHistory: z.string().min(3, { message: "Please provide crop history." }),
  advancedDetails: z.string().optional(),
});

export default function CropAdvisoryPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropRecommendationOutput | null>(null);
  const [lastRequest, setLastRequest] = useState<z.infer<typeof formSchema> | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      soilPh: 7,
      nitrogen: 50,
      phosphorus: 50,
      potassium: 50,
      soilType: "",
      cropHistory: "",
      advancedDetails: "",
    },
  });

  const handleLocationFetch = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const locationString = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          form.setValue("location", locationString);
          toast({
            title: "Location Fetched",
            description: `Your location has been set to: ${locationString}`,
          });
        },
        (error) => {
          console.error("Error fetching location:", error);
          toast({
            variant: "destructive",
            title: "Could not fetch location",
            description: "Please ensure you have granted location permissions.",
          });
        }
      );
    } else {
       toast({
          variant: "destructive",
          title: "Location not supported",
          description: "Your browser does not support geolocation.",
        });
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    setLastRequest(values);

    const soilData = `pH: ${values.soilPh}, Nitrogen: ${values.nitrogen}%, Phosphorus: ${values.phosphorus}%, Potassium: ${values.potassium}%, Soil Type: ${values.soilType}. ${values.advancedDetails}`;
    
    try {
      const recommendation = await getCropRecommendation({
        location: values.location,
        soilData: soilData,
        cropHistory: values.cropHistory,
      });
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input placeholder="e.g., 28.6139, 77.2090" {...field} />
                      </FormControl>
                      <Button type="button" variant="outline" size="icon" onClick={handleLocationFetch}>
                        <MapPin className="h-4 w-4" />
                        <span className="sr-only">Use my location</span>
                      </Button>
                    </div>
                    <FormDescription>Weather will be auto-detected for this location.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="soilPh"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil pH</FormLabel>
                    <FormControl>
                      <Slider
                        min={0}
                        max={14}
                        step={0.1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                      />
                    </FormControl>
                    <FormDescription>Current pH: {field.value}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nitrogen"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nitrogen (N)</FormLabel>
                    <FormControl>
                       <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                      />
                    </FormControl>
                     <FormDescription>Value: {field.value}%</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

               <FormField
                control={form.control}
                name="phosphorus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phosphorus (P)</FormLabel>
                    <FormControl>
                       <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                      />
                    </FormControl>
                     <FormDescription>Value: {field.value}%</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

               <FormField
                control={form.control}
                name="potassium"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Potassium (K)</FormLabel>
                    <FormControl>
                       <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                      />
                    </FormControl>
                     <FormDescription>Value: {field.value}%</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Type</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a soil type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Alluvial">Alluvial Soil</SelectItem>
                        <SelectItem value="Black">Black Soil</SelectItem>
                        <SelectItem value="Red">Red Soil</SelectItem>
                        <SelectItem value="Laterite">Laterite Soil</SelectItem>
                        <SelectItem value="Arid">Arid Soil</SelectItem>
                        <SelectItem value="Forest">Forest & Mountain Soil</SelectItem>
                        <SelectItem value="Saline">Saline & Alkaline Soil</SelectItem>
                        <SelectItem value="Peaty">Peaty & Marshy Soil</SelectItem>
                      </SelectContent>
                    </Select>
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
                      <Input placeholder="e.g., Rice, Wheat, Sugarcane in last 3 years" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
                <CollapsibleTrigger asChild>
                   <Button variant="link" className="p-0 text-primary">
                    <ChevronDown className={`mr-2 h-4 w-4 transition-transform ${isAdvancedOpen && 'rotate-180'}`} />
                    Advanced Details (Optional)
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 pt-2">
                   <FormField
                      control={form.control}
                      name="advancedDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Other Soil & Water Details</FormLabel>
                          <FormControl>
                            <Textarea placeholder="e.g., Organic Carbon: 0.5%, Water Salinity: low, Irrigation source: Canal" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </CollapsibleContent>
              </Collapsible>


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
      
      <div className="space-y-4">
        {loading && (
          <div className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
              <Bot className="h-16 w-16 text-primary animate-bounce" />
              <p className="mt-4 text-lg font-medium">Analyzing your data...</p>
              <p className="text-sm text-muted-foreground">Our AI is finding the best crops for you.</p>
          </div>
        )}
        
        {lastRequest && !loading && !result && (
            <p>No result</p>
        )}

        {result && lastRequest && (
          <div className="space-y-4 rounded-lg bg-muted/50 p-4">
            {/* User message */}
            <div className="flex items-start gap-3 justify-end">
              <div className="rounded-lg bg-primary text-primary-foreground p-3 max-w-sm">
                <p className="font-semibold">My Request</p>
                <p className="text-sm">Location: {lastRequest.location}</p>
                <p className="text-sm">Soil: {lastRequest.soilType}, pH {lastRequest.soilPh}</p>
                <p className="text-sm">History: {lastRequest.cropHistory}</p>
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
                  <p className="font-semibold text-primary">Recommended Crops</p>
                  <p className="font-bold text-lg">{result.recommendedCrops}</p>
                </div>
                 <div>
                  <p className="font-semibold text-primary">Why this recommendation?</p>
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
