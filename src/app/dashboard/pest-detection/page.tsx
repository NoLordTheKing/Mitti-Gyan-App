"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Sparkles, Bot, Bug } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { detectPestDisease, type DetectPestDiseaseOutput } from "@/ai/flows/pest-disease-detection-from-image";
import { useToast } from "@/hooks/use-toast";

export default function PestDetectionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectPestDiseaseOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setResult(null);
    }
  };
  
  const handleSubmit = async () => {
    if (!file || !preview) {
      toast({
        variant: "destructive",
        title: "No file selected",
        description: "Please upload an image of the crop.",
      });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const detection = await detectPestDisease({ photoDataUri: preview });
      setResult(detection);
    } catch (error) {
      console.error("Error detecting pest/disease:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem analyzing your image.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Pest &amp; Disease Detection</CardTitle>
          <CardDescription>Upload a photo of your crop to detect potential issues.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="picture">Crop Image</Label>
            <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
          </div>
          
          {preview && (
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                <Image src={preview} alt="Crop preview" fill style={{ objectFit: 'cover' }} />
            </div>
          )}

          <Button onClick={handleSubmit} disabled={loading || !file} className="w-full">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Bug className="mr-2 h-4 w-4" />
            )}
            Analyze Image
          </Button>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        {loading && (
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
                <Bot className="h-16 w-16 text-primary animate-bounce" />
                <p className="mt-4 text-lg font-medium">Scanning for issues...</p>
                <p className="text-sm text-muted-foreground">Our AI is inspecting your crop photo.</p>
            </CardContent>
          </Card>
        )}
        {result && (
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent" />
                    <CardTitle>AI Analysis Report</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <h3 className="font-semibold text-lg">Detected Issue</h3>
                    <p className="text-muted-foreground text-xl font-bold">{result.detectedIssue}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Confidence</h3>
                    <div className="flex items-center gap-2">
                        <Progress value={result.confidence * 100} className="w-[60%]" />
                        <span className="font-mono text-sm">{(result.confidence * 100).toFixed(0)}%</span>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Recommendation</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{result.recommendation}</p>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
