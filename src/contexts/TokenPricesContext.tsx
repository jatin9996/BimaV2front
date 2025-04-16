import React, { createContext, useContext, useState, useCallback } from 'react';
import { getTokenPrice } from '../utils/priceFeed';

// Define the shape of the context value
interface TokenPricesContextValue {
  getPriceForPair: (token1Symbol: string, token2Symbol: string) => Promise<number | null>;
}

// Create the context with a default value of undefined
const TokenPricesContext = createContext<TokenPricesContextValue | undefined>(undefined);

// Define props for the provider component
interface TokenPricesProviderProps {
  children: React.ReactNode;
}

export const TokenPricesProvider: React.FC<TokenPricesProviderProps> = ({ children }) => {
  const getPriceForPair = useCallback(async (token1Symbol: string, token2Symbol: string): Promise<number | null> => {
    try {
      const [price1, price2] = await Promise.all([
        getTokenPrice(token1Symbol),
        getTokenPrice(token2Symbol)
      ]);
      
      // Type assertion assuming getTokenPrice returns a number
      const numPrice1 = price1 as number;
      const numPrice2 = price2 as number;
      
      return numPrice1 / numPrice2;
    } catch (error) {
      console.error('Error getting price for pair:', error);
      return null;
    }
  }, []);

  const value: TokenPricesContextValue = {
    getPriceForPair
  };

  return (
    <TokenPricesContext.Provider value={value}>
      {children}
    </TokenPricesContext.Provider>
  );
};

export const useTokenPrices = (): TokenPricesContextValue => {
  const context = useContext(TokenPricesContext);
  if (context === undefined) {
    throw new Error('useTokenPrices must be used within a TokenPricesProvider');
  }
  return context;
};