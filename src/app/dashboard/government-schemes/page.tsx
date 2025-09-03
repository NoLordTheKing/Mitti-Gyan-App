
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const schemes = [
  {
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    description: "An insurance service for farmers for their yields. It provides financial support to farmers suffering crop loss/damage arising out of unforeseen events.",
    tags: ["Insurance", "All India"],
    link: "https://pmfby.gov.in/",
  },
  {
    title: "Kisan Credit Card (KCC) Scheme",
    description: "Provides farmers with timely access to credit for their cultivation needs as well as for non-farm activities.",
    tags: ["Credit", "Finance", "All India"],
    link: "https://www.india.gov.in/spotlight/kisan-credit-card-scheme",
  },
  {
    title: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    description: "A central sector scheme with 100% funding from the Government of India that provides income support to all landholding farmer families.",
    tags: ["Income Support", "All India"],
    link: "https://pmkisan.gov.in/",
  },
  {
    title: "Soil Health Card Scheme",
    description: "A scheme to issue soil health cards to farmers every two years to provide a basis to address nutritional deficiencies in soil.",
    tags: ["Soil Health", "Advisory"],
    link: "https://soilhealth.dac.gov.in/",
  },
  {
    title: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
    description: "Aims to enhance water access and efficiency with the motto 'Har Khet Ko Pani'. It focuses on creating irrigation infrastructure and promoting water-saving techniques.",
    tags: ["Irrigation", "Water Conservation"],
    link: "https://pmksy.gov.in/",
  },
  {
    title: "National Agriculture Market (eNAM)",
    description: "A pan-India electronic trading portal that networks existing APMC mandis to create a unified national market for agricultural commodities.",
    tags: ["Market", "Trading", "e-Governance"],
    link: "https://www.enam.gov.in/web/",
  },
  {
    title: "Rashtriya Krishi Vikas Yojana (RKVY)",
    description: "Aims at achieving 4% annual growth in the agriculture sector by allowing states to choose their own agriculture and allied sector development activities.",
    tags: ["Development", "State Govt."],
    link: "https://rkvy.nic.in/",
  },
  {
    title: "Paramparagat Krishi Vikas Yojana (PKVY)",
    description: "Promotes organic farming through the adoption of organic villages by cluster approach and PGS certification. It encourages farmers to produce organic food.",
    tags: ["Organic Farming", "Certification"],
    link: "https://pgsindia-ncof.gov.in/pkvy/index.aspx",
  },
];

export default function GovernmentSchemesPage() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Government Scheme Alerts</CardTitle>
          <CardDescription>
            Latest information on government schemes and subsidies for farmers.
          </CardDescription>
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {schemes.map((scheme, index) => (
          <Card key={index} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg">{scheme.title}</CardTitle>
              <div className="flex flex-wrap gap-2 pt-2">
                {scheme.tags.map((tag, tagIndex) => (
                  <Badge key={tagIndex} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">
                {scheme.description}
              </p>
            </CardContent>
            <CardFooter>
              <Button asChild variant="outline" className="w-full">
                <a href={scheme.link} target="_blank" rel="noopener noreferrer">
                  Learn More
                </a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
