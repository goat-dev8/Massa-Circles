import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Clock, Coins, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CircleCardProps {
  id: string;
  name: string;
  members: number;
  maxMembers: number;
  contributionAmount: number;
  totalRounds: number;
  currentRound: number;
  status: "active" | "upcoming" | "completed";
  nextPayoutIn?: string;
}

const CircleCard = ({
  id,
  name,
  members,
  maxMembers,
  contributionAmount,
  totalRounds,
  currentRound,
  status,
  nextPayoutIn,
}: CircleCardProps) => {
  const navigate = useNavigate();

  const statusConfig = {
    active: {
      label: "Active",
      className: "bg-success/10 text-success border-success/20",
    },
    upcoming: {
      label: "Upcoming",
      className: "bg-warning/10 text-warning border-warning/20",
    },
    completed: {
      label: "Completed",
      className: "bg-muted text-muted-foreground border-border",
    },
  };

  return (
    <Card className="p-6 glass-card hover:shadow-glow transition-all duration-300 hover:scale-[1.02] cursor-pointer group">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">
              {name}
            </h3>
            <Badge variant="outline" className={statusConfig[status].className}>
              {statusConfig[status].label}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Members</p>
              <p className="font-semibold">
                {members}/{maxMembers}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Per Round</p>
              <p className="font-semibold">{contributionAmount} MAS</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">
              {status === "completed"
                ? "Completed"
                : `Round ${Math.min(
                    currentRound,
                    totalRounds
                  )} of ${totalRounds}`}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary rounded-full h-2 transition-all duration-500"
              style={{
                width: `${Math.min((currentRound / totalRounds) * 100, 100)}%`,
              }}
            />
          </div>
        </div>

        {nextPayoutIn && status === "active" && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-secondary" />
            <span className="text-muted-foreground">Next payout in</span>
            <span className="font-semibold text-secondary">{nextPayoutIn}</span>
          </div>
        )}

        <Button
          onClick={() => navigate(`/circles/${id}`)}
          variant="outline"
          className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
        >
          View Details
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};

export default CircleCard;
