import { Wallet, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/contexts/WalletContext";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface WalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const WalletModal = ({ open, onOpenChange }: WalletModalProps) => {
  const { wallets, connectWallet, isLoading } = useWallet();
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (wallet: typeof wallets[0]) => {
    try {
      setError(null);
      setConnecting(wallet.name().toString());
      await connectWallet(wallet);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet");
    } finally {
      setConnecting(null);
    }
  };

  const getWalletIcon = (walletName: string) => {
    return <Wallet className="h-5 w-5 text-primary" />;
  };

  const getWalletDescription = (walletName: string) => {
    if (walletName.includes("MASSASTATION")) return "Official Massa wallet";
    if (walletName.includes("BEARBY")) return "Browser extension wallet";
    return "Massa-compatible wallet";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>
            Choose your preferred wallet to connect to Massa Circles
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <div className="space-y-3 mt-4">
          {isLoading ? (
            <div className="text-center py-4 text-muted-foreground">
              Loading wallets...
            </div>
          ) : wallets.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No Massa wallets detected. Please install Massa Station or Bearby wallet extension.
              </AlertDescription>
            </Alert>
          ) : (
            wallets.map((wallet) => {
              const walletName = wallet.name().toString();
              const isConnecting = connecting === walletName;
              
              return (
                <Button
                  key={walletName}
                  onClick={() => handleConnect(wallet)}
                  disabled={isConnecting}
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    {getWalletIcon(walletName)}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">
                      {walletName.includes("MASSASTATION") ? "Massa Station" : 
                       walletName.includes("BEARBY") ? "Bearby" : walletName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isConnecting ? "Connecting..." : getWalletDescription(walletName)}
                    </p>
                  </div>
                </Button>
              );
            })
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center mt-4">
          By connecting a wallet, you agree to our Terms of Service
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default WalletModal;
