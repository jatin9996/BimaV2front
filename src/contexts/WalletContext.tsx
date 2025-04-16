// import React, {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   ReactNode,
// } from "react";

// // Define the balance type separately for reusability
// interface Balance {
//   confirmed: number;
//   unconfirmed: number;
// }

// // Define the wallet context type
// interface WalletContextType {
//   walletConnected: boolean;
//   walletAddress: string | null;
//   balance: Balance | null;
//   connectWallet: () => Promise<void>;
//   disconnectWallet: () => Promise<void>;
//   updateBalance: () => Promise<void>;
//   connected: boolean;
// }

// // Define the UniSat window interface (assuming this is the wallet API you're using)
// interface UnisatWindow {
//   unisat?: {
//     getPublicKey?: () => string;
//     requestAccounts?: () => Promise<string[]>;
//     getAccounts?: () => Promise<string[]>;
//     signMessage?: (message: string, options: any) => Promise<string>;
//     getBalance?: () => Promise<Balance>;
//     disconnect?: () => Promise<void>;
//   };
// }

// // Extend the global Window interface
// declare global {
//   interface Window extends UnisatWindow {}
// }

// const WalletContext = createContext<WalletContextType | undefined>(undefined);

// // Export the WalletContext for use in other components
// export { WalletContext };

// // Custom hook with proper error handling
// export const useWallet = (): WalletContextType => {
//   const context = useContext(WalletContext);
//   if (context === undefined) {
//     throw new Error("useWallet must be used within a WalletProvider");
//   }
//   return context;
// };

// interface WalletProviderProps {
//   children: ReactNode;
// }

// export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
//   const [walletConnected, setWalletConnected] = useState<boolean>(false);
//   const [walletAddress, setWalletAddress] = useState<string | null>(null);
//   const [balance, setBalance] = useState<Balance | null>(null);

//   const updateBalance = async (): Promise<void> => {
//     if (window.unisat && walletConnected) {
//       try {
//         const balanceInfo = await window.unisat.getBalance();
//         setBalance(balanceInfo);
//       } catch (error) {
//         console.error("Failed to fetch balance:", error);
//         // Optionally rethrow or handle the error more specifically
//       }
//     }
//   };

//   useEffect(() => {
//     if (walletConnected) {
//       updateBalance();
//     } else {
//       setBalance(null);
//     }
//   }, [walletConnected]);

//   // const connectWallet = async (): Promise<void> => {
//   //   try {
//   //     if (typeof window.unisat === 'undefined') {
//   //       throw new Error('UniSat Wallet is not installed!');
//   //     }

//   //     await window.unisat.requestAccounts();
//   //     const accounts = await window.unisat.getAccounts();
//   //     if (accounts?.length > 0) {
//   //       setWalletAddress(accounts[0]);
//   //       setWalletConnected(true);
//   //     } else {
//   //       throw new Error('No accounts found');
//   //     }
//   //   } catch (error) {
//   //     console.error('Failed to connect to wallet:', error);
//   //     throw error; // Re-throw to allow consumers to handle it
//   //   }
//   // };

//   const connectWallet = async (): Promise<void> => {
//     if (!window.unisat) {
//       alert("UniSat Wallet is not installed!"); // Show an alert
//       return;
//     }

//     try {
//       await window.unisat.requestAccounts();
//       const accounts = await window.unisat.getAccounts();
//       if (accounts?.length > 0) {
//         setWalletAddress(accounts[0]);
//         setWalletConnected(true);
//       } else {
//         throw new Error("No accounts found");
//       }
//     } catch (error) {
//       console.error("Failed to connect to wallet:", error);
//     }
//   };

//   const disconnectWallet = async (): Promise<void> => {
//     try {
//       if (window.unisat) {
//         await window.unisat.disconnect();
//         setWalletConnected(false);
//         setWalletAddress(null);
//         setBalance(null);
//       }
//     } catch (error) {
//       console.error("Failed to disconnect wallet:", error);
//       throw error;
//     }
//   };

//   const contextValue: WalletContextType = {
//     walletConnected,
//     walletAddress,
//     balance,
//     connectWallet,
//     disconnectWallet,
//     updateBalance,
//     connected: walletConnected,
//   };

//   return (
//     <WalletContext.Provider value={contextValue}>
//       {children}
//     </WalletContext.Provider>
//   );
// };

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

interface Balance {
  confirmed: number;
  unconfirmed: number;
}

interface WalletContextType {
  walletConnected: boolean;
  walletAddress: string | null;
  balance: Balance | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => Promise<void>;
  updateBalance: () => Promise<void>;
  connected: boolean;
}

interface UnisatWindow {
  unisat?: {
    getPublicKey?: () => string;
    requestAccounts?: () => Promise<string[]>;
    getAccounts?: () => Promise<string[]>;
    signMessage?: (message: string, options: any) => Promise<string>;
    getBalance?: () => Promise<Balance>;
    disconnect?: () => Promise<void>;
  };
}

declare global {
  interface Window extends UnisatWindow {}
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export { WalletContext };

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);

  console.log("WalletProvider Loaded"); // Debugging log

  const updateBalance = async (): Promise<void> => {
    if (window.unisat && walletConnected) {
      try {
        const balanceInfo = await window.unisat.getBalance();
        setBalance(balanceInfo);
      } catch (error) {
        console.error("Failed to fetch balance:", error);
      }
    }
  };

  useEffect(() => {
    console.log("walletConnected state changed:", walletConnected);
    if (walletConnected) {
      updateBalance();
    } else {
      setBalance(null);
    }
  }, [walletConnected]);

  const connectWallet = async (): Promise<void> => {
    console.log("Attempting to connect wallet..."); // Debug log

    if (typeof window.unisat === "undefined") {
      console.warn("UniSat Wallet is NOT installed!");
      return;
    }

    try {
      console.log("Requesting accounts from UniSat...");
      await window.unisat.requestAccounts();

      console.log("Fetching accounts...");
      const accounts = await window.unisat.getAccounts();

      if (accounts?.length > 0) {
        console.log("Wallet connected! Address:", accounts[0]);
        setWalletAddress(accounts[0]);
        setWalletConnected(true);
      } else {
        console.warn("No accounts found.");
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  const disconnectWallet = async (): Promise<void> => {
    try {
      if (window.unisat) {
        await window.unisat.disconnect();
        setWalletConnected(false);
        setWalletAddress(null);
        setBalance(null);
      }
    } catch (error) {
      console.error("Failed to disconnect wallet:", error);
    }
  };

  return (
    <WalletContext.Provider
      value={{
        walletConnected,
        walletAddress,
        balance,
        connectWallet,
        disconnectWallet,
        updateBalance,
        connected: walletConnected,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
