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
import { useState } from "react";

const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी (Hindi)" },
  { code: "ta", name: "தமிழ் (Tamil)" },
  { code: "te", name: "తెలుగు (Telugu)" },
];

export default function LanguageSelectionPage() {
  const router = useRouter();
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const handleLanguageChange = (langCode: string) => {
    setSelectedLanguage(langCode);
  };

  const handleSave = () => {
    // Here you would typically save the language preference to a cookie or user profile
    // and then use a library like 'next-international' or 'react-i18next' to load the correct translations.
    // For this prototype, we'll just navigate back to the dashboard.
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
              variant={selectedLanguage === lang.code ? "default" : "outline"}
              className="w-full justify-between"
              onClick={() => handleLanguageChange(lang.code)}
            >
              {lang.name}
              {selectedLanguage === lang.code && <Check className="h-5 w-5" />}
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
