import { Wallet, Bell, Globe, Moon, Sun, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const Settings = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Settings</h1>
        <p className="text-lg text-muted-foreground">
          Manage your wallet connection and preferences
        </p>
      </div>

      {/* Wallet Section */}
      <Card className="p-6 glass-card">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">Connected Wallet</h2>
            <p className="text-sm text-muted-foreground">
              Your wallet is connected to Massa Mainnet
            </p>
          </div>
          <Badge className="bg-success/10 text-success border-success/20">
            Connected
          </Badge>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm font-medium">Wallet Type</p>
              <p className="text-sm text-muted-foreground">Massa Station</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm font-medium">Address</p>
              <p className="text-sm text-muted-foreground font-mono">AU1h...xK9w</p>
            </div>
            <Button variant="outline" size="sm">
              Copy
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm font-medium">Network</p>
              <p className="text-sm text-muted-foreground">Massa Mainnet</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm text-success">Active</span>
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        <Button variant="destructive" className="w-full">
          Disconnect Wallet
        </Button>
      </Card>

      {/* Preferences */}
      <Card className="p-6 glass-card">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Globe className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">Preferences</h2>
            <p className="text-sm text-muted-foreground">
              Customize your experience
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="dark-mode" className="text-base">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark themes
              </p>
            </div>
            <Switch id="dark-mode" defaultChecked />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select defaultValue="en">
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6 glass-card">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">Notifications</h2>
            <p className="text-sm text-muted-foreground">
              Manage how you receive updates
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-notifs">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive updates about your circles via email
              </p>
            </div>
            <Switch id="email-notifs" />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="payout-alerts">Payout Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when you're about to receive a payout
              </p>
            </div>
            <Switch id="payout-alerts" defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="contribution-reminders">Contribution Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Reminders before each round's contribution deadline
              </p>
            </div>
            <Switch id="contribution-reminders" defaultChecked />
          </div>
        </div>
      </Card>

      {/* Learn More */}
      <Card className="p-6 glass-card">
        <h2 className="text-xl font-semibold mb-4">Learn More</h2>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-between">
            About Massa Blockchain
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            Autonomous Smart Contracts Guide
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            Terms of Service
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Settings;
