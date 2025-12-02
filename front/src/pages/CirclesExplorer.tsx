import CircleCard from "@/components/CircleCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllCircles, getCircle } from "@/lib/massa/contracts";
import { Circle, CircleStatus } from "@/types/circle";
import { Filter, Loader2, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const CirclesExplorer = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCircles();
  }, []);

  const loadCircles = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all circle IDs
      const { circleIds } = await getAllCircles();

      // Fetch each circle's details
      const circlePromises = circleIds.map((id) => getCircle(id));
      const allCircles = await Promise.all(circlePromises);

      setCircles(allCircles);
    } catch (err) {
      console.error("Failed to load circles:", err);
      setError("Failed to load circles from blockchain");
      toast.error("Failed to load circles");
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

  const filteredCircles = circles.filter((circle) => {
    // Search by ID or creator address
    const matchesSearch =
      circle.id.toString().includes(searchQuery) ||
      circle.creator.toLowerCase().includes(searchQuery.toLowerCase());
    const status = getCircleStatus(circle);
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = circles.filter(
    (c) => getCircleStatus(c) === "active"
  ).length;
  const upcomingCount = circles.filter(
    (c) => getCircleStatus(c) === "upcoming"
  ).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Explore Circles</h1>
        <p className="text-lg text-muted-foreground">
          Browse and join savings circles from the community
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by circle ID or creator address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" className="gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          More Filters
        </Button>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-4">
        <Badge variant="outline" className="px-4 py-2">
          {circles.length} Total Circles
        </Badge>
        <Badge
          variant="outline"
          className="px-4 py-2 bg-success/10 text-success border-success/20"
        >
          {activeCount} Active
        </Badge>
        <Badge
          variant="outline"
          className="px-4 py-2 bg-warning/10 text-warning border-warning/20"
        >
          {upcomingCount} Upcoming
        </Badge>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">
            Loading circles from blockchain...
          </p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <Filter className="h-8 w-8 text-destructive" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Failed to load circles</h3>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={loadCircles}>Try Again</Button>
        </div>
      )}

      {/* Circles Grid */}
      {!loading && !error && filteredCircles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCircles.map((circle) => {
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
          })}
        </div>
      )}

      {/* Empty State (when no results) */}
      {!loading && !error && filteredCircles.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Filter className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">
            {circles.length === 0
              ? "No circles created yet"
              : "No circles found"}
          </h3>
          <p className="text-muted-foreground mb-6">
            {circles.length === 0
              ? "Be the first to create a savings circle!"
              : "Try adjusting your filters or search query"}
          </p>
          <Button onClick={() => setSearchQuery("")}>
            {circles.length === 0 ? "Create Circle" : "Clear Filters"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CirclesExplorer;
