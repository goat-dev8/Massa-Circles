import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useWallet } from "@/contexts/WalletContext";
import { createPublicClient } from "@/lib/massa/client";
import { getCirclesByMember } from "@/lib/massa/contracts";
import { getTimeUntilPeriod, nanoMasToMas } from "@/lib/massa/utils";
import { Circle, CircleStatus } from "@/types/circle";
import {
  ArrowRight,
  Clock,
  Coins,
  Repeat,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useWallet();
  const [userCircles, setUserCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (address && isConnected) {
      loadUserStats();
    }
  }, [address, isConnected]);

  const loadUserStats = async () => {
    if (!address) return;

    try {
      setLoading(true);
      const publicClient = createPublicClient();
      const circles = await getCirclesByMember(publicClient, address);
      setUserCircles(circles);
    } catch (err) {
      console.error("Failed to load user stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const getCircleStatus = (circle: Circle): "active" | "completed" => {
    // Check both enum and numeric value, plus currentRound > totalRounds as fallback
    if (
      Number(circle.status) === 1 ||
      circle.status === CircleStatus.Completed ||
      circle.currentRound > circle.totalRounds
    )
      return "completed";
    return "active";
  };

  const getNextPayoutText = (circle: Circle): string => {
    // Check if completed using robust check
    if (
      Number(circle.status) === 1 ||
      circle.status === CircleStatus.Completed ||
      circle.currentRound > circle.totalRounds
    )
      return "Completed";
    if (circle.currentRound === 0) return "Not started";

    const timeRemaining = getTimeUntilPeriod(circle.nextRoundPeriod);
    if (timeRemaining <= 0) return "Processing...";

    const days = Math.floor(timeRemaining / (24 * 60 * 60 * 1000));
    const hours = Math.floor(
      (timeRemaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)
    );

    if (days > 0) return `${days} day${days > 1 ? "s" : ""}`;
    if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""}`;
    return "< 1 hour";
  };

  const activeCircles = userCircles.filter(
    (c) => getCircleStatus(c) === "active"
  );
  const totalSaved = userCircles.reduce((sum, circle) => {
    const contributed =
      Number(circle.currentRound) * Number(circle.contributionPerRound);
    return sum + contributed;
  }, 0);

  const nextPayoutCircle =
    activeCircles.length > 0
      ? activeCircles.sort(
          (a, b) => Number(a.nextRoundPeriod) - Number(b.nextRoundPeriod)
        )[0]
      : null;

  const userStats = {
    circlesJoined: activeCircles.length,
    totalSaved: nanoMasToMas(BigInt(totalSaved)),
    nextPayoutETA: nextPayoutCircle
      ? getNextPayoutText(nextPayoutCircle)
      : "N/A",
    nextPayoutFrom: nextPayoutCircle?.name || "N/A",
  };

  return (
    <div className="space-y-12 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl gradient-hero p-12 md:p-16">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">
                Powered by Massa ASC
              </span>
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Autonomous Savings Circles on{" "}
            <span className="text-gradient">Massa</span>
          </h1>

          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Invite friends, deposit together, and rotate a lump sum every cycle.
            No organizer, no bank—just code enforced by Massa's Autonomous Smart
            Contracts.
          </p>

          <div className="flex flex-wrap gap-4">
            <Button
              size="lg"
              onClick={() => navigate("/create")}
              className="gap-2"
            >
              Create a Circle
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/circles")}
            >
              Explore Circles
            </Button>
          </div>
        </div>

        {/* Animated orbiting circles */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-64 h-64 opacity-30">
          <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
          <div className="absolute inset-4 rounded-full border-2 border-secondary/20" />
          <div className="absolute inset-8 rounded-full border-2 border-primary/20" />
          <div className="absolute top-0 left-1/2 w-4 h-4 -ml-2 rounded-full bg-primary animate-orbit" />
          <div
            className="absolute top-8 left-1/2 w-3 h-3 -ml-1.5 rounded-full bg-secondary"
            style={{ animation: "orbit 15s linear infinite" }}
          />
        </div>
      </section>

      {/* User Stats (if wallet connected) */}
      {isConnected && !loading && activeCircles.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">My Snapshot</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Circles Joined"
              value={userStats.circlesJoined}
              icon={Users}
              description="Active memberships"
            />
            <StatCard
              title="Total Saved"
              value={`${userStats.totalSaved} MAS`}
              icon={Coins}
            />
            <StatCard
              title="Next Payout"
              value={userStats.nextPayoutETA}
              icon={Clock}
              description={`From ${userStats.nextPayoutFrom}`}
            />
          </div>
        </section>
      )}

      {/* How it Works */}
      <section>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How It Works</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Simple, transparent, and fully automated savings circles
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: "1",
              title: "Create Circle",
              description: "Define members, amount, and number of rounds",
              icon: Users,
            },
            {
              step: "2",
              title: "Everyone Deposits",
              description: "All members contribute each round automatically",
              icon: Coins,
            },
            {
              step: "3",
              title: "Automated Payout",
              description: "Contract pays one member per round via ASC",
              icon: Repeat,
            },
            {
              step: "4",
              title: "Repeat & Complete",
              description: "Continues until everyone has received once",
              icon: TrendingUp,
            },
          ].map((step) => (
            <Card
              key={step.step}
              className="p-6 glass-card text-center hover:shadow-glow transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold text-primary mb-2">
                {step.step}
              </div>
              <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why Massa */}
      <section className="bg-card/50 rounded-3xl p-8 md:p-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why Massa?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Leveraging Massa's unique Autonomous Smart Contracts (ASC) for
            guaranteed execution
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Guaranteed Execution",
              description:
                "Deferred calls ensure payouts happen automatically—no manual triggers needed",
              icon: Shield,
            },
            {
              title: "No Bots or Servers",
              description:
                "Everything runs on-chain with Massa's ASC. Zero infrastructure costs",
              icon: Repeat,
            },
            {
              title: "Transparent & Fair",
              description:
                "All rules encoded in the smart contract. Everyone can verify the schedule",
              icon: Users,
            },
          ].map((feature) => (
            <Card
              key={feature.title}
              className="p-6 glass-card hover:shadow-glow transition-all duration-300"
            >
              <feature.icon className="h-8 w-8 text-secondary mb-4" />
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center bg-gradient-primary rounded-3xl p-12">
        <h2 className="text-3xl font-bold mb-4">Ready to Start Saving?</h2>
        <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
          Join thousands of users building wealth together through automated
          savings circles
        </p>
        <Button
          size="lg"
          variant="secondary"
          onClick={() => navigate("/create")}
        >
          Create Your First Circle
        </Button>
      </section>
    </div>
  );
};

export default Index;
