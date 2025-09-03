
"use client";

import { useState, useEffect } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { getSchemesByLocation, Scheme } from "@/ai/flows/scheme-retrieval-flow";


export default function GovernmentSchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

   useEffect(() => {
    const fetchLocationAndSchemes = () => {
      setLoading(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const currentLocation = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            
            try {
              const schemeData = await getSchemesByLocation({ location: currentLocation });
              setSchemes(schemeData.schemes);
            } catch (error) {
              console.error("Error fetching schemes:", error);
              toast({
                variant: "destructive",
                title: "Failed to fetch schemes",
                description: "Could not retrieve government schemes for your location.",
              });
               // Load default schemes as a fallback
              const schemeData = await getSchemesByLocation({ location: 'default' });
              setSchemes(schemeData.schemes);
            } finally {
              setLoading(false);
            }
          },
          async (error) => {
            console.error("Error fetching location:", error);
            toast({
              title: "Location access denied",
              description: "Showing national schemes. Enable location for state-specific results.",
            });
             try {
                const schemeData = await getSchemesByLocation({ location: 'default' });
                setSchemes(schemeData.schemes);
            } catch (e) {
                 console.error("Error fetching default schemes:", e);
            } finally {
                setLoading(false);
            }
          }
        );
      } else {
        toast({
          variant: "destructive",
          title: "Location not supported",
          description: "Your browser does not support geolocation.",
        });
        setLoading(false);
      }
    };

    fetchLocationAndSchemes();
  }, [toast]);


  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Government Scheme Alerts</CardTitle>
          <CardDescription>
            {loading 
              ? "Finding relevant schemes for you..." 
              : "Latest information on national and state-level schemes for farmers."
            }
          </CardDescription>
        </CardHeader>
      </Card>

      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : schemes.length === 0 ? (
         <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Could not load any schemes at the moment.</p>
            </CardContent>
         </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {schemes.map((scheme, index) => (
            <Card key={index} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{scheme.title}</CardTitle>
                <div className="flex flex-wrap gap-2 pt-2">
                  {scheme.tags.map((tag, tagIndex) => (
                    <Badge key={tagIndex} variant={tag.toLowerCase() === 'all india' ? 'default' : 'secondary'}>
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
      )}
    </div>
  );
}
