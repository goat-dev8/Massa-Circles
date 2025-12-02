import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MassaConfig } from "@/lib/massa/config";
import { getAllCircles, getCircle } from "@/lib/massa/contracts";
import { getNetworkTime } from "@/lib/massa/utils";
import { Circle, CircleStatus } from "@/types/circle";
import { AlertCircle, Bot, CheckCircle, Clock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface Execution {
  id: string;
  circleId: string;
  action: string;
  scheduledPeriod: bigint;
  status: "upcoming" | "completed";
  eta?: string;
}

const Automation = () => {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPeriod, setCurrentPeriod] = useState<bigint>(0n);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Get network time
      const { currentPeriod: period } = await getNetworkTime();
      setCurrentPeriod(period);

      // Get all circles
      const { circleIds } = await getAllCircles();
      const circleDetails = await Promise.all(
        circleIds.map((id) => getCircle(id))
      );

      setCircles(circleDetails);

      // Build executions list from circles
      const execList: Execution[] = [];

      for (const circle of circleDetails) {
        if (
          circle.status === CircleStatus.Active ||
          circle.currentRound === 0
        ) {
          // Calculate ETA
          const periodsRemaining = Number(circle.nextRoundPeriod - period);
          const msRemaining = periodsRemaining * MassaConfig.periodDurationMs;

          let eta = "Now";
          if (periodsRemaining > 0) {
            const minutes = Math.floor(msRemaining / 60000);
            const hours = Math.floor(minutes / 60);
            const days = Math.floor(hours / 24);

            if (days > 0) eta = `${days}d ${hours % 24}h`;
            else if (hours > 0) eta = `${hours}h ${minutes % 60}m`;
            else eta = `${minutes}m`;
          }

          execList.push({
            id: `${circle.id}-next`,
            circleId: circle.id.toString(),
            action:
              circle.currentRound === 0
                ? `Start Round 1`
                : `Execute Round ${circle.currentRound + 1} Payout`,
            scheduledPeriod: circle.nextRoundPeriod,
            status: periodsRemaining > 0 ? "upcoming" : "upcoming",
            eta,
          });
        }

        // Add completed rounds (cap at totalRounds to avoid showing extra rounds)
        if (circle.currentRound > 0) {
          const completedRounds = Math.min(
            Number(circle.currentRound),
            Number(circle.totalRounds)
          );
          for (let r = 1; r <= completedRounds; r++) {
            execList.push({
              id: `${circle.id}-round-${r}`,
              circleId: circle.id.toString(),
              action: `Round ${r} Payout`,
              scheduledPeriod: 0n,
              status: "completed",
            });
          }
        }
      }

      // Sort: upcoming first by period, then completed
      execList.sort((a, b) => {
        if (a.status === "upcoming" && b.status === "completed") return -1;
        if (a.status === "completed" && b.status === "upcoming") return 1;
        if (a.status === "upcoming" && b.status === "upcoming") {
          return Number(a.scheduledPeriod - b.scheduledPeriod);
        }
        return 0;
      });

      setExecutions(execList);
    } catch (err) {
      console.error("Failed to load automation data:", err);
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    upcoming: {
      icon: Clock,
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/20",
    },
    completed: {
      icon: CheckCircle,
      color: "text-success",
      bg: "bg-success/10",
      border: "border-success/20",
    },
    failed: {
      icon: AlertCircle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/20",
    },
  };

  const upcomingCount = executions.filter(
    (e) => e.status === "upcoming"
  ).length;
  const completedCount = executions.filter(
    (e) => e.status === "completed"
  ).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Autonomous Execution</h1>
        <p className="text-lg text-muted-foreground">
          Monitor Massa's Autonomous Smart Contract executions
        </p>
      </div>

      {/* Hero Card */}
      <Card className="p-8 glass-card bg-gradient-primary">
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 rounded-2xl bg-primary-foreground/10 flex items-center justify-center">
            <Bot className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-primary-foreground mb-2">
              Autonomous Execution Timeline
            </h2>
            <p className="text-primary-foreground/80 leading-relaxed">
              Massa's Autonomous Smart Contracts (ASC) use deferred calls to
              schedule each round of payouts automatically. No bots, no servers,
              no manual triggers—everything happens on-chain with guaranteed
              execution.
            </p>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading executions...</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 glass-card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming</p>
                  <p className="text-2xl font-bold">{upcomingCount}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 glass-card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{completedCount}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 glass-card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Circles</p>
                  <p className="text-2xl font-bold">{circles.length}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Timeline */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Execution Timeline</h2>
            {executions.length === 0 ? (
              <Card className="p-8 glass-card text-center">
                <p className="text-muted-foreground">
                  No scheduled executions yet
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {executions.map((execution) => {
                  const config = statusConfig[execution.status];
                  const StatusIcon = config.icon;

                  return (
                    <Card
                      key={execution.id}
                      className="p-6 glass-card hover:shadow-glow transition-all duration-300"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center`}
                        >
                          <StatusIcon className={`h-6 w-6 ${config.color}`} />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-lg font-semibold mb-1">
                                {execution.action}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Circle #{execution.circleId}
                              </p>
                            </div>
                            <Badge
                              variant="outline"
                              className={`${config.bg} ${config.color} ${config.border}`}
                            >
                              {execution.status}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-6 text-sm">
                            {execution.status === "upcoming" ? (
                              <div>
                                <span className="text-muted-foreground">
                                  ETA:{" "}
                                </span>
                                <span className="font-medium text-warning">
                                  {execution.eta}
                                </span>
                              </div>
                            ) : (
                              <div>
                                <span className="text-muted-foreground">
                                  Status:{" "}
                                </span>
                                <span className="font-medium text-success">
                                  Executed
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Automation;
