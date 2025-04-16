// import React from "react";
// import { useWallet } from "../contexts/WalletContext";
// import styled from "styled-components";
// import './WalletConnect.css';

// interface WalletContextType {
//   walletAddress: string | null;
//   connected: boolean;
//   connectWallet: () => void;
//   disconnectWallet: () => void;
// }

// // Type the styled components
// const ConnectButton = styled.button.attrs({
//   className: 'ConnectButton'
// })`
//   border-radius: 8px;
//   border: 1px solid transparent;
//   padding: 8px 12px;
//   font-size: 1rem;
//   font-weight: 500;
//   background-color: #1a1a1a;
//   cursor: pointer;
//   transition: color 0.2s ease-in-out;

//   &:hover {
//     border-color: #646cff;
//   }

//   &:focus {
//     outline: 4px solid #646cff;
//   }
// `;

// const WalletAddress = styled.div.attrs({
//   className: 'WalletAddress'
// })`
//   cursor: pointer;
//   color: #646cff;

//   &:hover {
//     color: #535bf2;
//   }
// `;

// const WalletConnect = (): React.ReactElement => {
//   const {
//     walletAddress,
//     connected,
//     connectWallet,
//     disconnectWallet
//   } = useWallet() as unknown as WalletContextType;

//   return (
//     <>
//       {!connected ? (
//         <ConnectButton onClick={connectWallet}>
//           Connect Xverse Wallet
//         </ConnectButton>
//       ) : (
//         <WalletAddress onClick={disconnectWallet}>
//           {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
//         </WalletAddress>
//       )}
//     </>
//   );
// };

// export default WalletConnect;

import React from "react";
import { useWallet } from "../contexts/WalletContext";
import styled from "styled-components";
import "./WalletConnect.css";

const ConnectButton = styled.button`
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 8px 12px;
  font-size: 1rem;
  font-weight: 500;
  background-color: #ff5001;
  color: white;
  cursor: pointer;
  margin: 10px 10px;
  transition: color 0.2s ease-in-out;

  &:focus {
    outline: 4px solid #646cff;
  }
`;

const WalletAddress = styled.div`
  cursor: pointer;
  color: #ff5001;
  padding: 8px;
  margin: 10px 10px;
  border: 1px solid #ff5001;
  border-radius: 8px;
`;

const WalletConnect = (): React.ReactElement => {
  const { walletAddress, connected, connectWallet, disconnectWallet } =
    useWallet();

  console.log("WalletConnect Component Loaded"); // Debugging log
  console.log("Wallet Connected:", connected);
  console.log("Wallet Address:", walletAddress);

  return (
    <>
      {!connected ? (
        <ConnectButton onClick={connectWallet}>
          Connect Unisat Wallet
        </ConnectButton>
      ) : (
        <WalletAddress onClick={disconnectWallet}>
          {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
        </WalletAddress>
      )}
    </>
  );
};

export default WalletConnect;
