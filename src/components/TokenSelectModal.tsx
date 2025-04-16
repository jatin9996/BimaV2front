import React, { useState, useEffect } from "react";
import styled from "styled-components";

// Token interface
interface Token {
  symbol: string;
  name: string;
  logo: string;
  coingeckoId: string;
  price?: number;
}

interface TokenSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (token: Token) => void;
  selectedToken: Token | null;
  otherToken: Token | null;
}

// Static token list (only 2 tokens)
const staticTokens: Token[] = [
  {
    symbol: "tBTC",
    name: "Tokenized Bitcoin",
    logo: "https://coin-images.coingecko.com/coins/images/11224/large/0x18084fba666a33d37592fa2633fd49a74dd93a88.png?1696511155",
    coingeckoId: "bitcoin",
    price: 80000,
  },
  {
    symbol: "USBD",
    name: "BIMA•USBD•BOOM",
    logo: "https://coin-images.coingecko.com/coins/images/55074/large/USBD.png?1743599232",
    coingeckoId: "usbd",
    price: 1,
  },
];

// Styled Components
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 20px;
  padding: 20px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  color: #111827;
  font-size: 18px;
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  font-size: 24px;
  cursor: pointer;
`;

const TokenList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const TokenItem = styled.button`
  display: flex;
  align-items: center;
  padding: 12px;
  background: #f9fafb;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.3s;

  &:hover {
    background: #f3f4f6;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const TokenLogo = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  margin-right: 12px;
`;

const TokenInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const TokenName = styled.span`
  font-weight: 600;
  color: #111827;
`;

const TokenSymbol = styled.span`
  font-size: 14px;
  color: #6b7280;
`;

const ConversionInfo = styled.div`
  margin-left: auto;
  text-align: right;
  color: #6b7280;
  font-size: 14px;
`;

const TokenPrice = styled.div``;

const TokenSelectModal: React.FC<TokenSelectModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedToken,
  otherToken,
}) => {
  const [filteredTokens, setFilteredTokens] = useState<Token[]>(staticTokens);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const filtered = staticTokens.filter(
      (token) =>
        token.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        token.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredTokens(filtered);
  }, [searchQuery]);

  const getConversionRate = (token: Token): string | null => {
    if (!otherToken || !token.price || !otherToken.price) return null;
    const rate = token.price / otherToken.price;
    return `1 ${token.symbol} = ${rate.toFixed(6)} ${otherToken.symbol}`;
  };

  const formatPrice = (price: number): string =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Select a Token</ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>

        <input
          style={{
            padding: "12px",
            width: "100%",
            borderRadius: "10px",
            border: "1px solid #d1d5db",
            marginBottom: "16px",
            fontSize: "16px",
          }}
          placeholder="Search by name or symbol"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <TokenList>
          {filteredTokens.map((token) => (
            <TokenItem
              key={token.symbol}
              onClick={() => {
                onSelect(token);
                onClose();
              }}
              disabled={token.symbol === selectedToken?.symbol}
            >
              <TokenLogo src={token.logo} alt={token.name} />
              <TokenInfo>
                <TokenName>{token.symbol}</TokenName>
                <TokenSymbol>{token.name}</TokenSymbol>
              </TokenInfo>
              <ConversionInfo>
                <TokenPrice>{formatPrice(token.price || 0)}</TokenPrice>
                {otherToken && <div>{getConversionRate(token)}</div>}
              </ConversionInfo>
            </TokenItem>
          ))}
        </TokenList>
      </ModalContent>
    </ModalOverlay>
  );
};

export default TokenSelectModal;
