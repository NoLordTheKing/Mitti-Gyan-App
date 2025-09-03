
"use client";

import { Check, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useLanguage, languages } from "@/hooks/use-language";

export default function LanguageSelectionPage() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const handleSave = () => {
    // Navigate back to the dashboard after saving.
    router.push("/dashboard");
  };

  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Globe className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>Choose Your Language</CardTitle>
              <CardDescription>
                Select your preferred language for the app.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              variant={language === lang.code ? "default" : "outline"}
              className="w-full justify-between"
              onClick={() => setLanguage(lang.code)}
            >
              {lang.name}
              {language === lang.code && <Check className="h-5 w-5" />}
            </Button>
          ))}
          <Button onClick={handleSave} className="w-full mt-4">
            Save and Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
