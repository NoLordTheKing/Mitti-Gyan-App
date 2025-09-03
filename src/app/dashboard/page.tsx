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
import { CloudDrizzle, Sun, ThermometerSnowflake, Wind } from "lucide-react";

function WeatherAlerts() {
  const alerts = [
    {
      title: "Heat Wave Warning",
      description: "High temperatures expected for the next 3 days.",
      severity: "destructive",
      icon: Sun,
    },
    {
      title: "Light Rain Expected",
      description: "Light showers predicted tomorrow afternoon.",
      severity: "default",
      icon: CloudDrizzle,
    },
    {
      title: "Strong Winds",
      description: "Wind speeds may reach up to 40 km/h.",
      severity: "secondary",
      icon: Wind,
    },
    {
      title: "Frost Warning",
      description: "Possibility of frost tonight. Protect sensitive crops.",
      severity: "destructive",
      icon: ThermometerSnowflake,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weather Alerts</CardTitle>
        <CardDescription>
          Location-based alerts and predictions for your farm.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.map((alert, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="w-8 h-8 flex-shrink-0 pt-1">
                <alert.icon className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{alert.title}</p>
                  <Badge variant={alert.severity === 'destructive' ? 'destructive' : 'outline'}>{alert.severity === "destructive" ? "High" : "Low"}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {alert.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MarketPrices() {
  const prices = [
    { crop: "Tomato", market: "Mandi, District A", price: "₹2,500/q", trend: "up" },
    { crop: "Wheat", market: "Bazaar, District B", price: "₹2,100/q", trend: "stable" },
    { crop: "Onion", market: "Mandi, District A", price: "₹1,800/q", trend: "down" },
    { crop: "Potato", market: "Chowk, District C", price: "₹1,500/q", trend: "up" },
    { crop: "Rice (Basmati)", market: "Bazaar, District B", price: "₹7,800/q", trend: "stable" },
  ];

  const TrendIndicator = ({ trend }: { trend: string }) => {
    if (trend === "up") return <span className="text-green-600">▲</span>;
    if (trend === "down") return <span className="text-destructive">▼</span>;
    return <span className="text-muted-foreground">─</span>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Price Tracking</CardTitle>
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
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Mitti Gyan!</CardTitle>
          <CardDescription>Your AI-powered farming assistant. Select a tool from the sidebar to get started.</CardDescription>
        </CardHeader>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <WeatherAlerts />
        <MarketPrices />
      </div>
    </div>
  );
}
