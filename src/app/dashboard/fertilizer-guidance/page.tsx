"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Bot, FlaskConical, ChevronDown } from "lucide-react";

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
import { getFertilizerGuidance, type FertilizerGuidanceOutput } from "@/ai/flows/fertilizer-guidance-from-soil-data";
import { useToast } from "@/hooks/use-toast";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";

const formSchema = z.object({
  location: z.string().min(2, { message: "Location is required." }),
  cropType: z.string().min(2, { message: "Crop type is required." }),
  soilPh: z.coerce.number().min(0).max(14),
  nitrogen: z.number().min(0).max(100),
  phosphorus: z.number().min(0).max(100),
  potassium: z.number().min(0).max(100),
  soilType: z.string().min(1, { message: "Soil type is required." }),
  advancedDetails: z.string().optional(),
});

export default function FertilizerGuidancePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FertilizerGuidanceOutput | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      cropType: "",
      soilPh: 7,
      nitrogen: 50,
      phosphorus: 50,
      potassium: 50,
      soilType: "",
      advancedDetails: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const soilData = `pH: ${values.soilPh}, Nitrogen: ${values.nitrogen}%, Phosphorus: ${values.phosphorus}%, Potassium: ${values.potassium}%, Soil Type: ${values.soilType}. ${values.advancedDetails || ''}`;

    try {
      const guidance = await getFertilizerGuidance({
        soilData: soilData,
        cropType: values.cropType,
        location: values.location,
      });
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Fertilizer Recommendation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{result.fertilizerRecommendation}</p>
                         <div className="space-y-4 mt-4">
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-muted-foreground">Nitrogen (N)</span>
                              <span className="text-sm font-medium">{form.getValues().nitrogen}%</span>
                            </div>
                            <Progress value={form.getValues().nitrogen} className="h-2" />
                          </div>
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-muted-foreground">Phosphorus (P)</span>
                              <span className="text-sm font-medium">{form.getValues().phosphorus}%</span>
                            </div>
                            <Progress value={form.getValues().phosphorus} className="h-2" />
                          </div>
                           <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-muted-foreground">Potassium (K)</span>
                              <span className="text-sm font-medium">{form.getValues().potassium}%</span>
                            </div>
                            <Progress value={form.getValues().potassium} className="h-2" />
                          </div>
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Application Instructions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{result.applicationInstructions}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Expected Benefits</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{result.expectedBenefits}</p>
                    </CardContent>
                </Card>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
