
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define available languages
export const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी (Hindi)" },
];

// Define translations
const translations = {
  en: {
    welcome: "Welcome to Mitti Gyan!",
    fetchingLocalData: "Fetching local data...",
    showingLocalData: "Showing data for your location.",
    enableLocation: "Your AI-powered farming assistant. Enable location for local insights.",
    loading: "Loading...",
    nav: {
        dashboard: "Dashboard",
        cropAdvisory: "Crop Advisory",
        fertilizerGuide: "Fertilizer Guide",
        pestDetection: "Pest Detection",
        yieldPrediction: "Yield Prediction",
        marketPrices: "Market Prices",
        communityForum: "Community Forum",
        govtSchemes: "Govt. Schemes",
    }
  },
  hi: {
    welcome: "मिट्टी ज्ञान में आपका स्वागत है!",
    fetchingLocalData: "स्थानीय डेटा प्राप्त हो रहा है...",
    showingLocalData: "आपके स्थान के लिए डेटा दिखाया जा रहा है।",
    enableLocation: "आपका एआई-संचालित खेती सहायक। स्थानीय जानकारी के लिए स्थान सक्षम करें।",
    loading: "लोड हो रहा है...",
     nav: {
        dashboard: "डैशबोर्ड",
        cropAdvisory: "फसल सलाहकार",
        fertilizerGuide: "उर्वरक गाइड",
        pestDetection: "कीट का पता लगाना",
        yieldPrediction: "उपज की भविष्यवाणी",
        marketPrices: "बाजार मूल्य",
        communityForum: "सामुदायिक मंच",
        govtSchemes: "सरकारी योजनाएं",
    }
  },
};

// Define the shape of the context
interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string) => string;
}

// Create the context with a default value
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Create a provider component
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState('en');

  const t = (key: string) => {
    const keys = key.split('.');
    let result: any = translations[language as keyof typeof translations];
    for(const k of keys){
        result = result?.[k];
    }
    return result || key;
  };
  

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Create a custom hook to use the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
