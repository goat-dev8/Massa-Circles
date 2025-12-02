import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useWallet } from "@/contexts/WalletContext";
import { createCircle } from "@/lib/massa/contracts";
import type { CircleFormData } from "@/types/circle";
import { ArrowLeft, ArrowRight, Bot, Check, Coins, Users } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const steps = [
  { id: 1, name: "Basics", icon: Users },
  { id: 2, name: "Financials", icon: Coins },
  { id: 3, name: "Members", icon: Users },
  { id: 4, name: "Review", icon: Check },
];

const CreateCircle = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const navigate = useNavigate();
  const { connectedAccount, isConnected, address } = useWallet();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    visibility: "public",
    contributionAmount: "",
    numberOfRounds: "",
    frequency: "monthly",
    startDate: "",
    quickStart: false, // Start in ~1 minute
    members: [""],
  });

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!isConnected || !connectedAccount || !address) {
      toast.error("Please connect your wallet first");
      return;
    }

    // Validate form
    if (!formData.name.trim()) {
      toast.error("Circle name is required");
      return;
    }

    if (
      !formData.contributionAmount ||
      Number(formData.contributionAmount) <= 0
    ) {
      toast.error("Valid contribution amount is required");
      return;
    }

    if (!formData.numberOfRounds || Number(formData.numberOfRounds) < 2) {
      toast.error("At least 2 rounds are required");
      return;
    }

    if (!formData.startDate && !formData.quickStart) {
      toast.error("Start date is required (or enable Quick Start)");
      return;
    }

    const validMembers = formData.members.filter((m) => m.trim().length > 0);
    if (validMembers.length < 2) {
      toast.error("At least 2 members are required");
      return;
    }

    if (validMembers.length !== Number(formData.numberOfRounds)) {
      toast.error("Number of members must match number of rounds");
      return;
    }

    try {
      setIsSubmitting(true);

      // Calculate frequency and start period
      const { calculateTargetPeriod, getNetworkTime } = await import(
        "@/lib/massa/utils"
      );

      let startPeriod: bigint;

      if (formData.quickStart) {
        // Quick start: ~1 minute from now (4 periods + 10 safety buffer)
        const { currentPeriod } = await getNetworkTime();
        startPeriod = currentPeriod + BigInt(14); // ~14 periods = ~3.7 min (safe margin)
        toast.info("Circle will start in ~1-2 minutes!");
      } else {
        const startDate = new Date(formData.startDate);
        startPeriod = await calculateTargetPeriod(startDate);
      }

      // Convert frequency to periods
      const frequencyMap: Record<string, bigint> = {
        testing: BigInt(19), // ~5 minutes (300s / 16s ≈ 19 periods)
        weekly: BigInt(37800), // ~7 days
        biweekly: BigInt(75600), // ~14 days
        monthly: BigInt(162000), // ~30 days
      };

      const circleData: CircleFormData = {
        memberAddresses: validMembers,
        contributionAmount: formData.contributionAmount,
        frequencyInPeriods:
          frequencyMap[formData.frequency] || frequencyMap.monthly,
        startPeriod,
      };

      toast.info("Please confirm the transaction in your wallet...");

      const circleId = await createCircle(connectedAccount, circleData);

      toast.success(`Circle created successfully! ID: ${circleId}`);
      // Refresh balance after transaction
      setTimeout(() => {
        navigate(`/circles/${circleId}`);
      }, 1500);
    } catch (error: any) {
      console.error("Failed to create circle:", error);
      const errorMsg = error.message || "Failed to create circle";

      // Provide more helpful message for network errors
      if (
        errorMsg.includes("may have succeeded") ||
        errorMsg.includes("confirmation failed")
      ) {
        toast.warning(errorMsg);
        toast.info(
          "Please check 'My Circles' to see if your circle was created."
        );
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const addMember = () => {
    setFormData({
      ...formData,
      members: [...formData.members, ""],
    });
  };

  const updateMember = (index: number, value: string) => {
    const newMembers = [...formData.members];
    newMembers[index] = value;
    setFormData({ ...formData, members: newMembers });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          onClick={() => navigate("/circles")}
          className="gap-2 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h1 className="text-4xl font-bold mb-2">Create New Circle</h1>
        <p className="text-lg text-muted-foreground">
          Set up your autonomous savings circle in a few simple steps
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  currentStep >= step.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {currentStep > step.id ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <step.icon className="h-5 w-5" />
                )}
              </div>
              <span
                className={`font-medium ${
                  currentStep >= step.id
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {step.name}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-0.5 bg-border mx-4" />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <Card className="p-8 glass-card">
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <Label htmlFor="name">Circle Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Monthly Savers Club"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Tell potential members about this circle..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="mt-2"
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="visibility">Visibility</Label>
              <Select
                value={formData.visibility}
                onValueChange={(value) =>
                  setFormData({ ...formData, visibility: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">
                    Public - Anyone can request to join
                  </SelectItem>
                  <SelectItem value="private">Private - Invite only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <Label htmlFor="amount">Contribution Per Round (MAS) *</Label>
              <Input
                id="amount"
                type="number"
                placeholder="500"
                value={formData.contributionAmount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contributionAmount: e.target.value,
                  })
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="rounds">Number of Rounds *</Label>
              <Input
                id="rounds"
                type="number"
                placeholder="10"
                value={formData.numberOfRounds}
                onChange={(e) =>
                  setFormData({ ...formData, numberOfRounds: e.target.value })
                }
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Must match the number of members
              </p>
            </div>

            <div>
              <Label htmlFor="frequency">Frequency</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) =>
                  setFormData({ ...formData, frequency: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="testing">⚡ Testing (5 min)</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    startDate: e.target.value,
                    quickStart: false,
                  })
                }
                className="mt-2"
                disabled={formData.quickStart}
              />
            </div>

            <div className="flex items-center space-x-2 p-3 rounded-lg border border-primary/30 bg-primary/5">
              <input
                type="checkbox"
                id="quickStart"
                checked={formData.quickStart}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quickStart: e.target.checked,
                    startDate: "",
                  })
                }
                className="w-4 h-4 accent-primary"
              />
              <Label
                htmlFor="quickStart"
                className="cursor-pointer flex items-center gap-2"
              >
                <Bot className="h-4 w-4 text-primary" />
                <span>⚡ Quick Start (~1-2 min) - For testing ASC</span>
              </Label>
            </div>

            {formData.contributionAmount && formData.numberOfRounds && (
              <Card className="p-4 bg-primary/5 border-primary/20">
                <p className="text-sm font-medium mb-2">Summary</p>
                <div className="space-y-1 text-sm">
                  <p>
                    Total per member:{" "}
                    <span className="font-semibold">
                      {Number(formData.contributionAmount) *
                        Number(formData.numberOfRounds)}{" "}
                      MAS
                    </span>
                  </p>
                  <p>
                    Total per payout:{" "}
                    <span className="font-semibold">
                      {Number(formData.contributionAmount) *
                        Number(formData.numberOfRounds)}{" "}
                      MAS
                    </span>
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <Label>Member Addresses</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Add Massa addresses for all circle members (including yourself)
              </p>

              <div className="space-y-3">
                {formData.members.map((member, index) => (
                  <Input
                    key={index}
                    placeholder="AU1..."
                    value={member}
                    onChange={(e) => updateMember(index, e.target.value)}
                  />
                ))}
              </div>

              <Button
                variant="outline"
                onClick={addMember}
                className="mt-4 w-full"
              >
                Add Another Member
              </Button>
            </div>

            <Card className="p-4 bg-secondary/5 border-secondary/20">
              <div className="flex items-start gap-3">
                <Bot className="h-5 w-5 text-secondary mt-0.5" />
                <div>
                  <p className="text-sm font-medium mb-1">
                    Automated Scheduling
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The smart contract will automatically handle deposits and
                    payouts using Massa's Autonomous Smart Contracts. No manual
                    intervention needed!
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Review Your Circle</h3>
              <p className="text-muted-foreground">
                Please review all details before creating your circle
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Circle Name
                </p>
                <p className="font-semibold">{formData.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Visibility</p>
                <p className="font-semibold capitalize">
                  {formData.visibility}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Contribution
                </p>
                <p className="font-semibold">
                  {formData.contributionAmount} MAS
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Rounds</p>
                <p className="font-semibold">{formData.numberOfRounds}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Frequency</p>
                <p className="font-semibold capitalize">{formData.frequency}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Members</p>
                <p className="font-semibold">
                  {formData.members.filter((m) => m).length}
                </p>
              </div>
            </div>

            <Card className="p-4 bg-warning/5 border-warning/20">
              <p className="text-sm font-medium mb-2">⚠️ Important</p>
              <p className="text-sm text-muted-foreground">
                Once created, the circle configuration cannot be changed. Please
                ensure all details are correct. Network fees will apply for
                contract deployment.
              </p>
            </Card>
          </div>
        )}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {currentStep < steps.length ? (
          <Button onClick={handleNext}>
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="gap-2">
            <Check className="h-4 w-4" />
            Create Circle
          </Button>
        )}
      </div>
    </div>
  );
};

export default CreateCircle;
