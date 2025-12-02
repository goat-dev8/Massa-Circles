import { createPublicClient } from "@/lib/massa/client";
import { formatMas } from "@/lib/massa/utils";
import { getWallets, Wallet } from "@massalabs/wallet-provider";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

// Account type from wallet provider - using any since the actual Provider type
// comes from @massalabs/massa-web3 which is injected by the wallet
type WalletAccount = any;

interface WalletContextType {
  wallets: Wallet[];
  connectedWallet: Wallet | null;
  connectedAccount: WalletAccount | null;
  isConnected: boolean;
  isLoading: boolean;
  connectWallet: (wallet: Wallet) => Promise<void>;
  disconnectWallet: () => Promise<void>;
  address: string | null;
  networkName: string | null;
  balance: string | null;
  balanceLoading: boolean;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [connectedWallet, setConnectedWallet] = useState<Wallet | null>(null);
  const [connectedAccount, setConnectedAccount] =
    useState<WalletAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [networkName, setNetworkName] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  // Load available wallets on mount
  useEffect(() => {
    const loadWallets = async () => {
      try {
        const availableWallets = await getWallets();
        setWallets(availableWallets);
      } catch (error) {
        console.error("Failed to load wallets:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadWallets();
  }, []);

  // Set up listeners for account and network changes
  useEffect(() => {
    if (!connectedWallet) return;

    const accountChangeListener = connectedWallet.listenAccountChanges?.(
      (address: string) => {
        console.log("Account changed:", address);
        // Reload accounts when account changes
        connectedWallet.accounts().then((accounts) => {
          if (accounts.length > 0) {
            setConnectedAccount(accounts[0]);
          }
        });
      }
    );

    const networkChangeListener = connectedWallet.listenNetworkChanges?.(
      (network: any) => {
        console.log("Network changed:", network);
        setNetworkName(typeof network === "string" ? network : network.name);
      }
    );

    return () => {
      accountChangeListener?.unsubscribe?.();
      networkChangeListener?.unsubscribe?.();
    };
  }, [connectedWallet]);

  const connectWallet = async (wallet: Wallet) => {
    try {
      setIsLoading(true);

      const walletName = wallet.name();

      // Bearby requires explicit connect, MassaStation doesn't
      if (walletName.toString().includes("BEARBY")) {
        const connected = await wallet.connect();
        if (!connected) {
          throw new Error("Failed to connect to wallet");
        }
      }

      // Get accounts
      const accounts = await wallet.accounts();
      if (accounts.length === 0) {
        throw new Error("No accounts found in wallet");
      }

      // Get network info
      const networkInfo = await wallet.networkInfos();

      setConnectedWallet(wallet);
      setConnectedAccount(accounts[0]);
      setNetworkName(networkInfo.name);

      console.log("Wallet connected:", walletName);
      console.log("Account:", accounts[0].address);
      console.log("Network:", networkInfo.name);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshBalance = async () => {
    if (!connectedAccount?.address) {
      setBalance(null);
      return;
    }

    try {
      setBalanceLoading(true);
      const publicClient = createPublicClient();

      // Use balanceOf API from JsonRpcPublicProvider
      const balanceInfo = await publicClient.balanceOf([
        connectedAccount.address,
      ]);

      if (balanceInfo.length > 0) {
        const finalBalance = balanceInfo[0].balance;
        setBalance(formatMas(finalBalance));
      }
    } catch (error) {
      console.error("Failed to fetch balance:", error);
      setBalance(null);
    } finally {
      setBalanceLoading(false);
    }
  };

  // Fetch balance when account changes
  useEffect(() => {
    if (connectedAccount?.address) {
      refreshBalance();

      // Refresh balance every 30 seconds
      const interval = setInterval(refreshBalance, 30000);
      return () => clearInterval(interval);
    } else {
      setBalance(null);
    }
  }, [connectedAccount?.address]);

  const disconnectWallet = async () => {
    try {
      if (connectedWallet) {
        const walletName = connectedWallet.name();
        if (walletName.toString().includes("BEARBY")) {
          await connectedWallet.disconnect();
        }
      }

      setConnectedWallet(null);
      setConnectedAccount(null);
      setNetworkName(null);
      setBalance(null);
    } catch (error) {
      console.error("Failed to disconnect wallet:", error);
    }
  };

  const value: WalletContextType = {
    wallets,
    connectedWallet,
    connectedAccount,
    isConnected: !!connectedAccount,
    isLoading,
    connectWallet,
    disconnectWallet,
    address: connectedAccount?.address ?? null,
    networkName,
    balance,
    balanceLoading,
    refreshBalance,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};
