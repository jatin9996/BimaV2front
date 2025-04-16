const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';

// Define interfaces for the data structures
export interface Token {
  symbol: string;
  name: string;
  logo: string;
  coingeckoId: string;
}

interface PriceResponse {
  [key: string]: {
    usd: number;
  };
}

// Async function to get token price with proper typing
export const getTokenPrice = async (tokenId: string): Promise<number> => {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/simple/price?ids=${tokenId}&vs_currencies=usd`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PriceResponse = await response.json();
    return data[tokenId]?.usd ?? 0; // Use nullish coalescing for safer default
  } catch (error) {
    console.error('Error fetching price:', error);
    return 0;
  }
};

// Typed token array
export const tokens: Token[] = [
  { 
    symbol: 'tBTC', 
    name: 'Tokenized Bitcoin', 
    logo: 'https://pbs.twimg.com/profile_images/1822041772576460801/LEJSjZWK_400x400.jpg',
    coingeckoId: 'tbtc'
  },
  { 
    symbol: 'USBD', 
    name: 'BIMA•USBD•BOOM', 
    logo: 'https://ord-testnet4.saturnbtc.io/content/d24adea114f786715229b3bb2d4fe7fece73559c8c792213fdad30a492a497aai0',
    coingeckoId: 'dai'
  }
];