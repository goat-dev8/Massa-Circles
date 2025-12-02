import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import WalletModal from "../WalletModal";
import { useWallet } from "@/contexts/WalletContext";

const Topbar = () => {
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const { isConnected, address, networkName, balance, balanceLoading, disconnectWallet } = useWallet();

  const handleConnectWallet = () => {
    setWalletModalOpen(true);
  };

  const handleDisconnect = async () => {
    await disconnectWallet();
  };

  const formatAddress = (addr: string) => {
    if (!addr) return "";
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
  };

  const getInitials = (addr: string) => {
    if (!addr) return "??";
    return addr.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-lg">
        <div className="flex h-16 items-center gap-4 px-6">
          <SidebarTrigger className="-ml-2" />
          
          <div className="flex items-center gap-2 ml-auto">
            <Badge variant="outline" className="gap-2 px-3 py-1">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-xs font-medium">
                {networkName || "Massa Mainnet"}
              </span>
            </Badge>

            {!isConnected ? (
              <Button onClick={handleConnectWallet} className="gap-2">
                <Wallet className="h-4 w-4" />
                Connect Wallet
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {getInitials(address || "")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline">
                      {formatAddress(address || "")}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-mono text-xs" disabled>
                    {address}
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled>
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm text-muted-foreground">Balance:</span>
                      <span className="font-semibold">
                        {balanceLoading ? "..." : balance ? `${balance} MAS` : "Error"}
                      </span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleDisconnect}>
                    Disconnect Wallet
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </header>

      <WalletModal
        open={walletModalOpen}
        onOpenChange={setWalletModalOpen}
      />
    </>
  );
};

export default Topbar;
