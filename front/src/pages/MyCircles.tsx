import CircleCard from "@/components/CircleCard";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet } from "@/contexts/WalletContext";
import {
  getCircle,
  getCirclesByCreator,
  getCirclesByMember,
} from "@/lib/massa/contracts";
import { nanoMasToMas } from "@/lib/massa/utils";
import { Circle, CircleStatus } from "@/types/circle";
import { Clock, Coins, Loader2, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const MyCircles = () => {
  const { address, isConnected } = useWallet();
  const navigate = useNavigate();
  const [hostedCircles, setHostedCircles] = useState<Circle[]>([]);
  const [joinedCircles, setJoinedCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (address && isConnected) {
      loadUserCircles();
    } else {
      setHostedCircles([]);
      setJoinedCircles([]);
      setLoading(false);
    }
  }, [address, isConnected]);

  const loadUserCircles = async () => {
    if (!address) return;

    try {
      setLoading(true);

      // Get circle IDs
      const [hostedIds, joinedIds] = await Promise.all([
        getCirclesByCreator(address),
        getCirclesByMember(address),
      ]);

      // Fetch circle details for hosted circles
      const hostedCirclesData = await Promise.all(
        hostedIds.map((id) => getCircle(id))
      );

      // Fetch circle details for joined circles (excluding ones we created)
      const joinedOnlyIds = joinedIds.filter(
        (id) => !hostedIds.some((hid) => hid === id)
      );
      const joinedCirclesData = await Promise.all(
        joinedOnlyIds.map((id) => getCircle(id))
      );

      setHostedCircles(hostedCirclesData);
      setJoinedCircles(joinedCirclesData);
    } catch (err) {
      console.error("Failed to load user circles:", err);
      toast.error("Failed to load your circles");
    } finally {
      setLoading(false);
    }
  };

  const getCircleStatus = (
    circle: Circle
  ): "active" | "upcoming" | "completed" => {
    // Check both enum and numeric value, plus currentRound > totalRounds as fallback
    if (
      Number(circle.status) === 1 ||
      circle.status === CircleStatus.Completed ||
      circle.currentRound > circle.totalRounds
    )
      return "completed";
    if (circle.currentRound === 0) return "upcoming";
    return "active";
  };

  // Calculate stats
  const allCircles = [...hostedCircles, ...joinedCircles];

  const totalSaved = allCircles.reduce((sum, circle) => {
    // Cap currentRound at totalRounds for calculation
    const roundsCompleted = Math.min(circle.currentRound, circle.totalRounds);
    const contributed = BigInt(roundsCompleted) * circle.contributionAmount;
    return sum + contributed;
  }, 0n);

  const stats = {
    hosted: hostedCircles.length,
    joined: joinedCircles.length,
    totalSaved: nanoMasToMas(totalSaved),
    nextPayout: "N/A",
  };

  const renderCircleCard = (circle: Circle) => {
    const isCompleted =
      Number(circle.status) === 1 ||
      circle.status === CircleStatus.Completed ||
      circle.currentRound > circle.totalRounds;
    return (
      <CircleCard
        key={circle.id.toString()}
        id={circle.id.toString()}
        name={`Circle #${circle.id}`}
        members={circle.members.length}
        maxMembers={circle.members.length}
        contributionAmount={Number(circle.contributionAmount) / 1e9}
        totalRounds={circle.totalRounds}
        currentRound={circle.currentRound}
        status={getCircleStatus(circle)}
        nextPayoutIn={isCompleted ? "Completed" : "Active"}
      />
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">My Circles</h1>
        <p className="text-lg text-muted-foreground">
          Manage your hosted and joined savings circles
        </p>
      </div>

      {!isConnected ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Connect Your Wallet</h3>
          <p className="text-muted-foreground mb-6">
            Please connect your wallet to view your circles
          </p>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading your circles...</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard
              title="Circles Hosted"
              value={stats.hosted}
              icon={Users}
              description="Circles you created"
            />
            <StatCard
              title="Circles Joined"
              value={stats.joined}
              icon={TrendingUp}
              description="Joined memberships"
            />
            <StatCard
              title="Total Saved"
              value={`${stats.totalSaved.toFixed(2)} MAS`}
              icon={Coins}
            />
            <StatCard
              title="Next Payout"
              value={stats.nextPayout}
              icon={Clock}
            />
          </div>

          {/* Circles Tabs */}
          <Tabs defaultValue="member" className="space-y-6">
            <TabsList>
              <TabsTrigger value="member">
                As Member ({allCircles.length})
              </TabsTrigger>
              <TabsTrigger value="host">
                As Host ({hostedCircles.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="member" className="space-y-6">
              {allCircles.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-muted-foreground mb-4">
                    You haven't joined any circles yet
                  </p>
                  <Button onClick={() => navigate("/circles")}>
                    Explore Circles
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {allCircles.map(renderCircleCard)}
                </div>
              )}
            </TabsContent>

            <TabsContent value="host" className="space-y-6">
              {hostedCircles.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-muted-foreground mb-4">
                    You haven't created any circles yet
                  </p>
                  <Button onClick={() => navigate("/create")}>
                    Create Circle
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hostedCircles.map(renderCircleCard)}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default MyCircles;
