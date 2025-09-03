"use client";

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CloudDrizzle, Sun, ThermometerSnowflake, Wind, MapPin, Loader2 } from "lucide-react";
import { getCurrentWeather } from '@/services/weather-service';
import { getMarketPrices, type MarketPrice } from '@/ai/flows/market-price-retrieval-flow';
import { useToast } from "@/hooks/use-toast";

function WeatherAlerts({ weather }: { weather: any }) {
  if (!weather) {
     return (
       <Card>
        <CardHeader>
          <CardTitle>Weather Alerts</CardTitle>
          <CardDescription>
            Enable location to see local weather.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-24">
            <p className="text-sm text-muted-foreground">No weather data.</p>
        </CardContent>
      </Card>
    );
  }

  const getWeatherIcon = (description: string) => {
    if (description.includes('rain') || description.includes('showers')) return CloudDrizzle;
    if (description.includes('sun') || description.includes('clear')) return Sun;
    if (description.includes('wind')) return Wind;
    if (description.includes('frost')) return ThermometerSnowflake;
    return Sun;
  }

  const Icon = getWeatherIcon(weather.description);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weather in {weather.location}</CardTitle>
        <CardDescription>
          Current conditions for your farm.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
           <div className="flex items-start gap-4">
              <div className="w-8 h-8 flex-shrink-0 pt-1">
                <Sun className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                  <p className="font-semibold">{weather.temperature}</p>
                  <p className="text-sm text-muted-foreground">Temperature</p>
              </div>
            </div>
             <div className="flex items-start gap-4">
              <div className="w-8 h-8 flex-shrink-0 pt-1">
                <Wind className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                  <p className="font-semibold">{weather.wind}</p>
                   <p className="text-sm text-muted-foreground">Wind</p>
              </div>
            </div>
             <div className="flex items-start gap-4">
              <div className="w-8 h-8 flex-shrink-0 pt-1">
                <Icon className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                  <p className="font-semibold">{weather.description}</p>
                   <p className="text-sm text-muted-foreground">Forecast</p>
              </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}


function MarketPrices({ prices, location }: { prices: MarketPrice[], location: string | null }) {
   if (!prices || prices.length === 0) {
     return (
       <Card>
        <CardHeader>
          <CardTitle>Market Price Tracking</CardTitle>
          <CardDescription>
            Enable location to see local prices.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48">
             <p className="text-sm text-muted-foreground">No market data.</p>
        </CardContent>
      </Card>
    );
  }


  const TrendIndicator = ({ trend }: { trend: string }) => {
    if (trend === "up") return <span className="text-green-600">▲</span>;
    if (trend === "down") return <span className="text-destructive">▼</span>;
    return <span className="text-muted-foreground">─</span>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Prices in {location}</CardTitle>
        <CardDescription>
          Current prices for key crops in nearby markets.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Crop</TableHead>
              <TableHead>Market</TableHead>
              <TableHead className="text-right">Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prices.map((item) => (
              <TableRow key={item.crop}>
                <TableCell className="font-medium">{item.crop}</TableCell>
                <TableCell className="text-muted-foreground">{item.market}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="font-semibold">{item.price}</span>
                    <TrendIndicator trend={item.trend} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [location, setLocation] = useState<string | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchLocationAndData = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            // In a real app, you'd use a reverse geocoding service here.
            // For now, we'll simulate a location name. We'll use a known location for the demo.
            const demoLocation = "Punjab, India"; 
            setLocation(demoLocation);

            try {
              const [weatherData, marketData] = await Promise.all([
                getCurrentWeather({ location: demoLocation }),
                getMarketPrices({ location: demoLocation })
              ]);
              setWeather({...weatherData, location: demoLocation});
              setPrices(marketData.prices);
            } catch (error) {
              console.error("Error fetching data:", error);
              toast({
                variant: "destructive",
                title: "Failed to fetch data",
                description: "Could not retrieve weather or market prices.",
              });
            } finally {
              setLoading(false);
            }
          },
          (error) => {
            console.error("Error fetching location:", error);
            toast({
              variant: "destructive",
              title: "Location access denied",
              description: "Please enable location access to see local data.",
            });
            setLoading(false);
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

    fetchLocationAndData();
  }, [toast]);


  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Mitti Gyan!</CardTitle>
          <CardDescription>
            {loading 
              ? "Fetching local data..." 
              : location 
              ? `Showing data for ${location}.` 
              : "Your AI-powered farming assistant. Enable location for local insights."}
          </CardDescription>
           {loading && <div className="flex items-center gap-2 pt-2"><Loader2 className="h-4 w-4 animate-spin" /><span>Loading...</span></div>}
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <WeatherAlerts weather={weather} />
        <MarketPrices prices={prices} location={location} />
      </div>
    </div>
  );
}
