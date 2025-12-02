import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet } from "@/contexts/WalletContext";
import { depositForRound, getCircle } from "@/lib/massa/contracts";
import {
  ActivityEvent,
  formatMas,
  getCircleEvents,
  getExplorerAddressUrl,
  getExplorerUrl,
  getNetworkTime,
} from "@/lib/massa/utils";
import { Circle, CircleStatus } from "@/types/circle";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle,
  Coins,
  ExternalLink,
  Loader2,
  PartyPopper,
  Play,
  PlusCircle,
  Send,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

// Helper to check if circle is completed (handles enum comparison issues)
const isCircleCompleted = (circle: Circle): boolean => {
  return (
    Number(circle.status) === 1 ||
    circle.status === CircleStatus.Completed ||
    circle.currentRound > circle.totalRounds
  );
};

const CircleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { connectedAccount, isConnected, address } = useWallet();

  const [circle, setCircle] = useState<Circle | null>(null);
  const [loading, setLoading] = useState(true);
  const [depositing, setDepositing] = useState(false);
  const [countdown, setCountdown] = useState<string>("");
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  useEffect(() => {
    if (id) {
      loadCircle();
      loadActivities();
    }
  }, [id]);

  const loadActivities = async () => {
    if (!id) return;
    setLoadingActivities(true);
    try {
      const events = await getCircleEvents(BigInt(id));
      setActivities(events);
    } catch (error) {
      console.error("Failed to load activities:", error);
    } finally {
      setLoadingActivities(false);
    }
  };

  // Update countdown every second
  useEffect(() => {
    if (!circle || isCircleCompleted(circle)) return;

    const updateCountdown = async () => {
      try {
        // Get current period from network
        const { currentPeriod, t0Ms } = await getNetworkTime();

        // Calculate periods remaining
        const periodsRemaining = Number(circle.nextRoundPeriod - currentPeriod);

        if (periodsRemaining <= 0) {
          setCountdown("Processing round...");
          return;
        }

        // Convert to milliseconds
        const msRemaining = periodsRemaining * t0Ms;

        const days = Math.floor(msRemaining / (24 * 60 * 60 * 1000));
        const hours = Math.floor(
          (msRemaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)
        );
        const minutes = Math.floor(
          (msRemaining % (60 * 60 * 1000)) / (60 * 1000)
        );
        const seconds = Math.floor((msRemaining % (60 * 1000)) / 1000);

        if (days > 0) {
          setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        } else if (hours > 0) {
          setCountdown(`${hours}h ${minutes}m ${seconds}s`);
        } else {
          setCountdown(`${minutes}m ${seconds}s`);
        }
      } catch (error) {
        console.error("Failed to update countdown:", error);
        setCountdown("Calculating...");
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [circle]);

  const loadCircle = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const circleData = await getCircle(BigInt(id));
      setCircle(circleData);
    } catch (err) {
      console.error("Failed to load circle:", err);
      toast.error("Failed to load circle details");
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async () => {
    if (!circle || !connectedAccount || !address) {
      toast.error("Please connect your wallet");
      return;
    }

    try {
      setDepositing(true);
      toast.info("Please confirm the transaction in your wallet...");

      await depositForRound(
        connectedAccount,
        circle.id,
        circle.contributionAmount
      );

      toast.success("Deposit successful!");
      // Reload circle data
      setTimeout(loadCircle, 2000);
    } catch (error: any) {
      console.error("Deposit error:", error);
      toast.error(error.message || "Failed to deposit");
    } finally {
      setDepositing(false);
    }
  };

  const getStatusBadge = () => {
    if (!circle) return null;

    if (isCircleCompleted(circle)) {
      return (
        <Badge className="bg-muted text-muted-foreground">Completed</Badge>
      );
    }
    if (circle.currentRound === 0) {
      return (
        <Badge className="bg-warning/10 text-warning border-warning/20">
          Upcoming
        </Badge>
      );
    }
    return (
      <Badge className="bg-success/10 text-success border-success/20">
        Active
      </Badge>
    );
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading circle details...</p>
      </div>
    );
  }

  if (!circle) {
    return (
      <div className="text-center py-16">
        <h3 className="text-xl font-semibold mb-2">Circle not found</h3>
        <Button onClick={() => navigate("/circles")}>Back to Circles</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate("/circles")}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Circles
      </Button>

      {/* Header Card */}
      <Card className="p-8 glass-card">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-3xl font-bold">
                Circle #{circle.id.toString()}
              </h1>
              {getStatusBadge()}
            </div>
            <p className="text-muted-foreground mb-6">
              Created by {formatAddress(circle.creator)}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Per Round</p>
                <p className="text-2xl font-bold">
                  {formatMas(circle.contributionAmount)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Members</p>
                <p className="text-2xl font-bold">{circle.members.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Payout
                </p>
                <p className="text-2xl font-bold">
                  {formatMas(
                    circle.contributionAmount * BigInt(circle.members.length)
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Next Round</p>
                <p className="text-2xl font-bold text-secondary">
                  {isCircleCompleted(circle)
                    ? "All Done!"
                    : countdown || "Calculating..."}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              size="lg"
              className="w-full md:w-auto"
              onClick={handleDeposit}
              disabled={
                !isConnected ||
                depositing ||
                isCircleCompleted(circle) ||
                circle.currentRound === 0
              }
            >
              {depositing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Depositing...
                </>
              ) : circle.currentRound === 0 ? (
                "Waiting for Round 1 to Start"
              ) : (
                "Pay This Round"
              )}
            </Button>
            {circle.currentRound === 0 && (
              <p className="text-sm text-muted-foreground text-center">
                First round starts in {countdown}
              </p>
            )}
            <Button variant="outline" size="sm" onClick={loadCircle}>
              Refresh Data
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-muted-foreground">Circle Progress</span>
            <span className="font-medium">
              {isCircleCompleted(circle)
                ? "Completed"
                : `Round ${Math.min(
                    Number(circle.currentRound),
                    Number(circle.totalRounds)
                  ).toString()} of ${circle.totalRounds.toString()}`}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className="bg-primary rounded-full h-3 transition-all duration-500"
              style={{
                width: `${Math.min(
                  (Number(circle.currentRound) / Number(circle.totalRounds)) *
                    100,
                  100
                )}%`,
              }}
            />
          </div>
        </div>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <Card className="p-6 glass-card">
            <h3 className="text-xl font-semibold mb-6">Payout Timeline</h3>
            <div className="space-y-4">
              {Array.from(
                { length: Number(circle.totalRounds) },
                (_, i) => i + 1
              ).map((round) => {
                const roundBigInt = BigInt(round);
                const isPaid = roundBigInt < BigInt(circle.currentRound);
                const isCurrent = roundBigInt === BigInt(circle.currentRound);
                const recipientIndex = (round - 1) % circle.members.length;
                const recipient = circle.members[recipientIndex].address;

                return (
                  <div key={round} className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isPaid
                          ? "bg-success/20 text-success"
                          : isCurrent
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isPaid ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <span className="font-semibold">{round}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">Round {round}</p>
                      <p className="text-sm text-muted-foreground">
                        {isPaid
                          ? "Completed"
                          : isCurrent
                          ? `Current - Payout in ${countdown}`
                          : "Upcoming"}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">
                      {formatAddress(recipient)}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <Card className="glass-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Address</TableHead>
                  <TableHead>Payout Round</TableHead>
                  <TableHead>
                    Has Paid Round {circle.currentRound.toString()}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {circle.members.map((member, index) => {
                  const payoutRound = (index % Number(circle.totalRounds)) + 1;
                  const hasPaidCurrent = member.hasPaidCurrentRound;

                  return (
                    <TableRow key={member.address}>
                      <TableCell>
                        <div className="font-mono text-sm">
                          {formatAddress(member.address)}
                          {member.address === circle.creator && (
                            <Badge variant="outline" className="ml-2">
                              Creator
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>Round {payoutRound}</TableCell>
                      <TableCell>
                        {circle.currentRound === 0 ? (
                          <Badge variant="outline">Not started</Badge>
                        ) : hasPaidCurrent ? (
                          <Badge className="bg-success/10 text-success border-success/20">
                            Paid
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-warning">
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <Card className="p-6 glass-card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Activity Log</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={loadActivities}
                disabled={loadingActivities}
              >
                {loadingActivities ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Refresh"
                )}
              </Button>
            </div>

            {loadingActivities ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading activities...</p>
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No activities found yet</p>
                <p className="text-sm mt-2">
                  Activities will appear as deposits and payouts occur
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <div
                    key={`${activity.type}-${index}`}
                    className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.type === "deposit"
                          ? "bg-blue-500/20 text-blue-500"
                          : activity.type === "payout"
                          ? "bg-success/20 text-success"
                          : activity.type === "created"
                          ? "bg-purple-500/20 text-purple-500"
                          : activity.type === "activated"
                          ? "bg-yellow-500/20 text-yellow-500"
                          : "bg-green-500/20 text-green-500"
                      }`}
                    >
                      {activity.type === "deposit" ? (
                        <Coins className="h-5 w-5" />
                      ) : activity.type === "payout" ? (
                        <Send className="h-5 w-5" />
                      ) : activity.type === "created" ? (
                        <PlusCircle className="h-5 w-5" />
                      ) : activity.type === "activated" ? (
                        <Play className="h-5 w-5" />
                      ) : (
                        <PartyPopper className="h-5 w-5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {activity.type === "deposit"
                            ? "Deposit Received"
                            : activity.type === "payout"
                            ? `Round ${activity.round || "?"} Payout`
                            : activity.type === "created"
                            ? "Circle Created"
                            : activity.type === "activated"
                            ? "Circle Activated"
                            : "Circle Completed"}
                        </p>
                        {activity.amount && activity.amount > 0n && (
                          <Badge
                            variant="outline"
                            className={
                              activity.type === "payout"
                                ? "text-success border-success/30"
                                : "text-blue-500 border-blue-500/30"
                            }
                          >
                            {formatMas(activity.amount)}
                          </Badge>
                        )}
                      </div>

                      {activity.from && (
                        <p className="text-sm text-muted-foreground">
                          From:{" "}
                          <a
                            href={getExplorerAddressUrl(activity.from)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono hover:text-primary transition-colors"
                          >
                            {formatAddress(activity.from)}
                            <ExternalLink className="h-3 w-3 inline ml-1" />
                          </a>
                        </p>
                      )}

                      {activity.to && (
                        <p className="text-sm text-muted-foreground">
                          To:{" "}
                          <a
                            href={getExplorerAddressUrl(activity.to)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono hover:text-primary transition-colors"
                          >
                            {formatAddress(activity.to)}
                            <ExternalLink className="h-3 w-3 inline ml-1" />
                          </a>
                        </p>
                      )}

                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.timestamp.toLocaleString()}
                      </p>
                    </div>

                    {activity.operationId && (
                      <a
                        href={getExplorerUrl(activity.operationId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        View
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CircleDetail;
