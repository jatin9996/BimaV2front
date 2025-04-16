interface Window {
    unisat: {
      getPublicKey(): string;
      requestAccounts: () => Promise<string[]>;
      getAccounts: () => Promise<string[]>;
      signMessage(message: string, options: any): Promise<string>;
      getBalance: () => Promise<{ confirmed: number; unconfirmed: number; }>;
      disconnect: () => Promise<void>;
      getNetwork: () => Promise<string>;
      sendBitcoin(toAddress: string, satoshis: number): Promise<string>;  
    };
  }
  