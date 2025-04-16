import React, { useState, useEffect, version } from "react";
import { useWallet } from "../contexts/WalletContext";
import TokenSelectModal from "./TokenSelectModal";
import { getTokenPrice } from "../utils/priceFeed";
import { RpcConnection, MessageUtil, PubkeyUtil,Maestro, Instruction as ArchInstruction, Message } from '@saturnbtcio/arch-sdk';
import { request, RpcErrorCode, AddressPurpose } from "sats-connect";
import { Buffer } from 'buffer';
import styled from 'styled-components';
import * as bech32 from 'bech32';

import {
  SwapContainer,
  SwapHeader,
  SwapTitle,
  TokenInput,
  InputRow,
  Input,
  TokenSelect,
  TokenLogo,
  SwapButton,
  SwitchButton
} from "../styles/SwapStyles";
import * as borsh from 'borsh';
import { WalletContext } from '../contexts/WalletContext';
import './Mint.css';
import * as ArchSdk from '@saturnbtcio/arch-sdk';
console.log(ArchSdk);
(window as any).Buffer = Buffer; // Make Buffer available globally
interface WalletData {
  currentRatio: number;
  collateral: number;
  btcPrice: number;
  totalLoanValue: number;
  liquidationDistance: number;
  liquidationPrice: number;
  priceBuffer: number;
  creditLimit: number;
  usedCredit: number;
}

// Interfaces
interface TokenData {
  symbol: string;
  name: string;
  logo: string;
  coingeckoId: string;
}

interface InstructionData {
  owner: Uint8Array;
  amount: number;
  ticker: string;
  decimals: number;
}

// Styled components
const ConversionRate = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  padding: 12px;
  text-align: left;
`;

const Mint = (): React.ReactElement => {
 

  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const { walletAddress, walletConnected } = useWallet();
  const [fromAmount, setFromAmount] = useState<string>("");
  const [toAmount, setToAmount] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'deposit' | 'transfer'| 'withdraw'>('deposit');
  const [senderUsbdBalance, setSenderUsbdBalance] = useState(0);
const [taprootAddress, setTaprootAddress] = useState(""); // From Unisat
const [btcBalance, setBtcBalance] = useState(0);
const [withdrawAmount, setWithdrawAmount] = useState("");


const connectUnisat = async () => {
  const accounts = await window.unisat.getAccounts();
  const address = accounts[0]; // should be a taproot address on testnet
  setTaprootAddress(address);
};
const PROGRAM_ID = 'ee323b12e2c3e338a8431210a6eda94782f50893f367647411c3cb9eb7004ba3';
const ACCOUNT_PUBKEY = 'e8b1e13566d8c741ea19a260eed51388bbee356d44c6f27e6c02fad8e1e586c7';
const BAL_PUBKEY = '4146173c4093a181a057ea78d516599ff52a915fc918f750e35220cb8d20360d';
const BAL_WALLET = 'tb1ps3n0surlxfe602p80ryvya69pnu7pqyv46qxv3aft00x6ej559ws092mfc';
const ACCOUNT_WALLET = 'tb1pqq70f23u2eu74telca8lstt76ap3cu5j4z7zt7epm0kwqd9e8t2qtpdxn5';
const RECE_PUBKEY = 'bd8e7880ada1223d9d371def513e39600aa4a7abc3bdc35e4b66541625947bfa';
const TRE_PUBKEY = 'af00eee43dce544b478f292c49ae039d005a9127932bf43445f9db21bea5262b';
const TRE_WALLET = 'tb1p0w0qzhv5cavn3a5aunjnvqzh0hejkhd0s48mh0cndw0rgefkqk4ssfmdv4';
const client = new RpcConnection('https://rpc-01.test.arch.network');
const maestro = new Maestro("https://arch-testnet.gomaestro-api.org/v0", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");
const apiKey = '5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i';

const accountPubkey = PubkeyUtil.fromHex(ACCOUNT_PUBKEY);
const [senderPubKey, setSenderPubKey] = useState(BAL_PUBKEY);
const [receiverPubKey, setReceiverPubKey] = useState(RECE_PUBKEY);
const [transferAmount, setTransferAmount] = useState("");
const [btcBalForBalAccount, setBTCBalForBalAccount] = useState<number | null>(null);

useEffect(() => {
  if (!BAL_WALLET) return;
  console.log("Fetching BTC balance for Bal account...");

  const fetchBTCBalanceForBal = async () => {
    try {
      console.log("Fetching at ", `https://mempool.space/testnet4/api/address/${BAL_WALLET}`);
      const res = await fetch(`https://mempool.space/testnet4/api/address/${BAL_WALLET}`);
    const json = await res.json();
    const sats = json.chain_stats.funded_txo_sum - json.chain_stats.spent_txo_sum;
    

      // Set balance for Bal account
      setBTCBalForBalAccount(sats);
      console.log("BTC balance for Bal account:", sats);
    } catch (error) {
      console.error("Error fetching BTC balance for Bal account:", error);
    }
  };

  fetchBTCBalanceForBal();
}, [BAL_WALLET]);
const getUsbdBalanceForPubKey = async (pubkey: string): Promise<bigint> => {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/json");
  myHeaders.append("api-key", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");

  try {
    const response = await fetch("/api/account/info", {
      method: "POST",
      headers: myHeaders,
      body: JSON.stringify([...PubkeyUtil.fromHex(pubkey)]),
      redirect: "follow" as RequestRedirect,
    });

    const data_info = await response.json();
    const tokenData = data_info.data?.data;

    if (!tokenData || tokenData.length < 8) {
      console.warn("Invalid data length for token account.");
      return 0n;
    }

    const balanceBytes = tokenData.slice(-8); // last 8 bytes = u64 LE
    const balanceArray = new Uint8Array(balanceBytes);
    const balance = new DataView(balanceArray.buffer).getBigUint64(0, true);

    return balance;
  } catch (error) {
    console.error(`Failed to fetch balance for ${pubkey}:`, error);
    return 0n;
  }
};



useEffect(() => {
  
  if (walletAddress) {
    connectUnisat();
  }

  
  if (!senderPubKey) return;

  const fetchBalance = async () => {
    const balance = await getUsbdBalanceForPubKey(receiverPubKey); // You implement this
    setSenderUsbdBalance(Number(balance));
  };

  fetchBalance();
}, [senderPubKey]);

// Fetch BTC balance when Taproot address changes
useEffect(() => {
  if (!taprootAddress) return;

  const fetchBtc = async () => {
    const res = await fetch(`https://mempool.space/testnet/api/address/${taprootAddress}`);
    const json = await res.json();
    const sats = json.chain_stats.funded_txo_sum - json.chain_stats.spent_txo_sum;
    setBtcBalance(sats);
  };

  fetchBtc();
}, [taprootAddress]);


  const [fromToken, setFromToken] = useState<TokenData>({
    symbol: "tBTC",
    name: "Tokenized Bitcoin",
    logo:  "https://coin-images.coingecko.com/coins/images/11224/large/0x18084fba666a33d37592fa2633fd49a74dd93a88.png?1696511155",
    coingeckoId: 'bitcoin'
  });
  const [toToken, setToToken] = useState<TokenData>({
    symbol: "USBD",
    name: "BIMA•USBD•BOOM",
    logo: "https://coin-images.coingecko.com/coins/images/55074/large/USBD.png?1743599232",
    coingeckoId: 'usbd'
  });
  const [isSelectingFrom, setIsSelectingFrom] = useState<boolean>(false);
  const [isSelectingTo, setIsSelectingTo] = useState<boolean>(false);
  const [conversionRate, setConversionRate] = useState<number | null>(null);

  const [balanceAccountBalance, setBalanceAccountBalance] = useState<bigint | null>(null);
  const [receiverAccountBalance, setReceiverAccountBalance] = useState<bigint | null>(null);
  

  async function getWalletPubkey() {
    const wallet_pubkey = (await window.unisat.getPublicKey()).slice(2);
    return wallet_pubkey; 
  }
  async function getxonlypubkey() {
    const wallet_address = await window.unisat.requestAccounts();
    const decoded = bech32.bech32m.decode(wallet_address[0]);
    const words = decoded.words;
    const xonly = Buffer.from(bech32.bech32m.fromWords(words.slice(1))); // skip the version byte
    return xonly.toString('hex');
  }
  async function fetchBTCBalance(taprootAddress: string): Promise<number> {
    try {
      const response = await fetch(`https://mempool.space/testnet/api/address/${taprootAddress}`);
      if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
  
      const json = await response.json();
      const sats = json.chain_stats.funded_txo_sum - json.chain_stats.spent_txo_sum;
      return sats; // in satoshis
    } catch (err) {
      console.error("Error fetching BTC balance:", err);
      return 0;
    }
  }
  async function getUtxo(walletAddress: string) {
    const str = `https://mempool.space/testnet4/api/address/${walletAddress}/utxo`;
    console.log(str);
    const response = await fetch(`https://mempool.space/testnet4/api/address/${walletAddress}/utxo`);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    console.log(response);
    const utxos = await response.json();
    console.log(utxos);
    if (!Array.isArray(utxos) || utxos.length === 0) {
      throw new Error("No UTXOs found!");
    }
    const maxUtxo = utxos.reduce((max, current) =>
      current.value > max.value ? current : max
    );
  
    console.log("Selected UTXO:", maxUtxo);
    return { 
      txid: maxUtxo.txid, 
      vout: maxUtxo.vout 
    };
  }
  function convertUSBDToBTC(usbdAmount: number): { sats: number; btc: number } {
    const SATOSHIS_PER_BTC = 100_000_000;
    const USBD_PER_BTC = 80_000;
  
    const satsPerUSBD = SATOSHIS_PER_BTC / USBD_PER_BTC;
    const sats = usbdAmount * satsPerUSBD;
    const btc = sats / SATOSHIS_PER_BTC;
  
    return { sats, btc };
  }
  
  async function getval(walletAddress: string) {
    try {
      const url = `https://mempool.space/testnet4/api/address/${walletAddress}/utxo`;
      console.log("Fetching UTXOs from:", url);
  
      const response = await fetch(url);
  
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status} - ${response.statusText}`);
      }
  
      const utxos = await response.json();
      console.log("Fetched UTXOs:", utxos);
  
      if (!Array.isArray(utxos) || utxos.length === 0) {
        throw new Error("No UTXOs found!");
      }
  
      const maxUtxo = utxos.reduce((max, current) =>
        current.value > max.value ? current : max
      );
  
      console.log("Selected UTXO:", maxUtxo);
  
      return {
        value: maxUtxo.value,
        txid: maxUtxo.txid,
        vout: maxUtxo.vout,
      };
    } catch (error) {
      console.error("Error fetching UTXO:", error);
      throw error;
    }
  }
  const [btcBalFromGetVal, setBtcBalFromGetVal] = useState<number>(0);

useEffect(() => {
  async function fetchUtxo() {
    try {
      const { value } = await getval(BAL_WALLET);
      setBtcBalFromGetVal(value);
    } catch (e) {
      console.error("Failed to fetch UTXO value:", e);
    }
  }

  fetchUtxo();
}, [BAL_WALLET]);

  const PUBKEYS = [
  BAL_PUBKEY,
  RECE_PUBKEY
];
  useEffect(() => {
    const fetchAllAccountsInfo = async () => {
      const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("api-key", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");
      try {
        for (let i = 0; i < PUBKEYS.length; i++) {
          const pubkey = PUBKEYS[i];

          const response = await fetch("/api/account/info", {
            method: "POST",
            headers: myHeaders,
            body: JSON.stringify([...PubkeyUtil.fromHex(pubkey)]),
            redirect: "follow" as RequestRedirect,
          });

          const data_info = await response.json();
          const token_balance = data_info.data.data;

          const balanceBytes = token_balance.slice(-8);
          const balanceArray = new Uint8Array(balanceBytes);
          const balance = new DataView(balanceArray.buffer).getBigUint64(0, true);

          console.log(`Balance for ${pubkey}:`, balance.toString());

          // Store only the balance for the first (balance) account
          if (i === 0) {
            setBalanceAccountBalance(balance);
          }
          if ( i === 1){
            setReceiverAccountBalance(balance);
        }
      }
      } catch (error) {
        console.error("Failed to fetch account info:", error);
      } 
    };

    fetchAllAccountsInfo();
  }, []);

  useEffect(() => {
    const fetchWalletData = async () => {
      try {
        const response = await fetch('/api/wallet'); 
        console.log('Response:', response);
        const data: WalletData = await response.json();
        setWalletData(data);
      } catch (error) {
        console.error('Error fetching wallet data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWalletData();
  }, []);

  // useEffect(() => {
  //   const updatePrices = async () => {
  //     const fromPrice = await getTokenPrice(fromToken.coingeckoId);
  //     const toPrice = await getTokenPrice(toToken.coingeckoId);
  //     console.log(fromPrice, toPrice, "UPDATED PRICES");
  //     if (fromPrice && toPrice) {
  //       const rate = fromPrice / toPrice;
  //       setConversionRate(rate);

  //       if (fromAmount) {
  //         setToAmount((parseFloat(fromAmount) * rate).toFixed(6));
  //       }
  //     }
  //   };

  //   updatePrices();
  // }, [fromToken, toToken, fromAmount]);

  useEffect(() => {
    const updatePrices = async () => {
      let fromPrice = await getTokenPrice(fromToken.coingeckoId);
      let toPrice = await getTokenPrice(toToken.coingeckoId);
  
      // Use fallback if fetching fails or price is null/undefined
      if (!fromPrice) {
        fromPrice = fromToken.symbol === 'tBTC' ? 80000 : 1;
        console.warn(`Using fallback price for ${fromToken.symbol}: $${fromPrice}`);
      }
  
      if (!toPrice) {
        toPrice = toToken.symbol === 'tBTC' ? 80000 : 1;
        console.warn(`Using fallback price for ${toToken.symbol}: $${toPrice}`);
      }
  
      const rate = fromPrice / toPrice;
      setConversionRate(rate);
  
      if (fromAmount) {
        const converted = parseFloat(fromAmount) * rate;
        setToAmount(converted.toFixed(6));
      }
    };
  
    updatePrices();
  }, [fromToken, toToken, fromAmount]);
  
  const handleFromAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFromAmount(value);
    const correspondingUSBD = value ? parseFloat(value) / 1.5 : 0;
    setToAmount(Math.max(correspondingUSBD, 0).toFixed(2));
  };
  const handleTransfer = async (amount: string | number) => {
    try {
      const parsedAmount = parseFloat(amount as string);
      console.log(parsedAmount);
      if (!parsedAmount || isNaN(parsedAmount) || parsedAmount <= 0) {
        console.error("Invalid amount");
        return;
      }
  
      if (!senderPubKey || !receiverPubKey) {
        console.error("Sender or receiver public key missing");
        return;
      }
  
      
      const walletPubkeyHex = await getWalletPubkey();
      const walletPubkeyBytes = Uint8Array.from(Buffer.from(walletPubkeyHex, "hex"));
  
      
  
      // Create instruction data
      const transferIndex = Buffer.from([3]);
      const transferBuffer = Buffer.alloc(8);
  
      const lower32 = parsedAmount >>> 0;
      const upper32 = Math.floor(parsedAmount / 0x100000000) >>> 0;
  
      transferBuffer.writeUInt32LE(lower32, 0);
      transferBuffer.writeUInt32LE(upper32, 4);
  
      const instructionData = Array.from(Buffer.concat([transferIndex, transferBuffer]));
  
      // Construct message
      const TransferInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          { pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY), is_signer: true, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY), is_signer: true, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(senderPubKey), is_signer: true, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(receiverPubKey), is_signer: true, is_writable: true },
        ],
        data: new Uint8Array(instructionData),
      };
  
     
  
      
  
      console.log("🔏 Signing message via Unisat...");
    
      
      const TransferMessage = {
        signers: [PubkeyUtil.fromHex(walletPubkeyHex)],
        instructions: [TransferInstruction],
      };

      // Sign mint message
      console.log("Requesting mint signature...");
      const transferMessageHash = Buffer.from(MessageUtil.hash(TransferMessage)).toString('hex');
      const transferSignature = await window.unisat.signMessage(transferMessageHash, "bip322-simple");
      const transferSigBytes = new Uint8Array(Buffer.from(transferSignature, 'base64')).slice(2);
      // Build request payload
      const transferbody = {
        version: Date.now() >>> 0,
        signatures: [Array.from(transferSigBytes)],
        message: {
          signers: TransferMessage.signers.map(signer => Array.from(signer)),
          instructions: TransferMessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id],
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey],
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data],
          }),
        ),
      }
    };
  
      console.log("📦 Sending transaction payload to API...");
      const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("api-key", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");
      const response = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(transferbody),
        redirect: "follow" as RequestRedirect,
      });
      const result = await response.json();
      console.log("✅ Transfer complete:", result.data);
    } catch (error) {
      console.error("❌ Transfer failed:", error);
    }
  };

  
  
  
  
  const handleSwitch = (): void => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  const handleSwap = async (): Promise<void> => {
    if (!walletConnected) {
      alert("Please connect your wallet first!");
      return;
    }

    if (!fromAmount) {
      alert("Please enter an amount to deposit");
      return;
    }
    function btcToSatoshi(btc: string): number {  
      return Math.round(parseFloat(btc) * 1e8);
    }


    const btcToSatoshis = (btc: number) => Math.round(btc * 1_0000_0000);
    const depositAmountValue = parseFloat(btcToSatoshis(Number(fromAmount)).toString());

    if (isNaN(depositAmountValue) || depositAmountValue <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    try {
      const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("api-key", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms)); 
      const acc1_info = await fetch('/api/account/info', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify([...PubkeyUtil.fromHex(RECE_PUBKEY || '')]),
        redirect: "follow" as RequestRedirect,
      });
      console.log("Account Info:", acc1_info);
       

      console.log(`Depositing ${depositAmountValue} BTC...`);
      const depo = await window.unisat.sendBitcoin(TRE_WALLET, depositAmountValue);
      const amt_depo = Buffer.alloc(8);
      const low_32 = depositAmountValue >>> 0;
      const up_32 = Math.floor(depositAmountValue / 0x100000000) >>> 0;
      amt_depo.writeUInt32LE(low_32, 0);
      amt_depo.writeUInt32LE(up_32, 4);
      console.log(`Deposited ${depositAmountValue} BTC`);
      console.log(depo);
      // Convert BTC to USBD
      const usbdAmount = toAmount ? parseFloat(toAmount) : 0;
      console.log(`Converting to ${usbdAmount} USBD...`);

      // Get wallet pubkey
      const pubkey = await getWalletPubkey();
      console.log(`Wallet pubkey: ${pubkey}`);
      // await delay(10000);
      // Get UTXO for deposit
      const {txid, vout} = await getUtxo(TRE_WALLET);
      console.log("UTXO Selected:", txid, vout);

      // Convert amount to satoshis and create buffer
      const amountInSatoshis = Math.round(usbdAmount * 1_0000_0000);
      const amountHex = Buffer.alloc(8);
      const lower32 = amountInSatoshis >>> 0;
      const upper32 = Math.floor(amountInSatoshis / 0x100000000) >>> 0;
      amountHex.writeUInt32LE(lower32, 0);
      amountHex.writeUInt32LE(upper32, 4);

      // Create deposit instruction data
      const depositIndex = Buffer.from([4]);
      const txidBuffer = Buffer.from(txid, "hex");
      const voutBuffer = Buffer.alloc(4);
      voutBuffer.writeUInt32LE(vout, 0);


      // Example values
      const owner = Buffer.from(PubkeyUtil.fromHex(ACCOUNT_PUBKEY)); // Example 32-byte owner (all zeroes)
      const ticker = "USDh"; // Example ticker
      const decimals = 6; // Example decimals
      const mint = usbdAmount; // Example value, ensure it's within safe range

    
      const mintBuffer = Buffer.alloc(8);

      const lower32_mint = mint >>> 0; // Lower 32 bits
      const upper32_mint = Math.floor(mint / 0x100000000) >>> 0; // Upper 32 bits

      mintBuffer.writeUInt32LE(lower32_mint, 0); // Write lower 4 bytes
      mintBuffer.writeUInt32LE(upper32_mint, 4); // Write upper 4 bytes

      const supply = 1000000; // Example value, ensure it's within safe range
      const supplyBuffer = Buffer.alloc(8);

      const lower32_sup = supply >>> 0; // Lower 32 bits
      const upper32_sup = Math.floor(supply / 0x100000000) >>> 0; // Upper 32 bits

      supplyBuffer.writeUInt32LE(lower32_sup, 0); // Write lower 4 bytes
      supplyBuffer.writeUInt32LE(upper32_sup, 4);
      // Convert ticker to bytes (UTF-8)
      const tickerBuffer = Buffer.from(ticker, "utf8");

      // Add ticker length as a prefix (1-byte length, assuming ticker ≤ 255 chars)
      const tickerLengthBuffer = Buffer.alloc(1);
      tickerLengthBuffer.writeUInt8(tickerBuffer.length, 0);

      // Convert decimals (u8) to byte
      const decimalsBuffer = Buffer.alloc(1);
      decimalsBuffer.writeUInt8(decimals, 0);
      const init_mint_Index = Buffer.from([0]);
      // Concatenate all parts
      const finalBuffer = Buffer.concat([
          init_mint_Index,
          owner,
          supplyBuffer,
          tickerBuffer,
          decimalsBuffer,
      ]);
      const depositData = Array.from(Buffer.concat([
        depositIndex,
        amt_depo,
        txidBuffer, 
        voutBuffer
      ]));


      // Create DEPOSIT INSTRUCTION



      const depositInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          {
            pubkey: PubkeyUtil.fromHex(TRE_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(BAL_PUBKEY),
            is_signer: false,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(pubkey),
            is_signer: true,
            is_writable: false,
          }

        ],
        data: new Uint8Array(depositData),
      };
          
      const depositMessage = {
        signers: [PubkeyUtil.fromHex(pubkey)],
        instructions: [depositInstruction],
      };
      // Sign deposit message
      console.log("Requesting deposit signature...");
      const depositMessageHash = Buffer.from(MessageUtil.hash(depositMessage)).toString('hex');
      const depositSignature = await window.unisat.signMessage(depositMessageHash, "bip322-simple");
      const depositSigBytes = new Uint8Array(Buffer.from(depositSignature, 'base64')).slice(2);
      console.log("Deposit Signature:", depositSignature);
      // Create deposit transaction
      let deposit_instruction = { 
          version: Date.now() >>> 0,
          signatures: [Array.from(depositSigBytes)],
          message: {
            signers: depositMessage.signers.map(signer => Array.from(signer)),
            instructions: depositMessage.instructions.map(instruction => ({
              program_id: [...instruction.program_id],
              accounts: instruction.accounts.map(account => ({
                pubkey: [...account.pubkey],
                is_signer: account.is_signer,
                is_writable: account.is_writable,
              })),
              data: [...instruction.data],
            })),
          }  
      };
      console.log("Deposit Transaction:", deposit_instruction);

      const depositResponse = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(deposit_instruction),
        redirect: "follow" as RequestRedirect,
      });
      const depositResult = await depositResponse.json();
      console.log("Deposit transaction response:", depositResult);
      if (!depositResponse.ok) {
        console.log(depositResponse);
        throw new Error(`HTTP error! Status: ${depositResponse.status}`);
      }
      // await delay(10000);
      // console.log("sending processed tx");
      // const dep_processed_tx = await fetch(`/api/transaction/${depositResult.data}`, {
      //   method: "GET",
      //   headers: myHeaders,
      //   redirect: "follow" as RequestRedirect,
      // });
      // console.log(dep_processed_tx)




      // Create init_MINT instruction

      const initmintInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: true,
          },

        ],
        data: new Uint8Array(finalBuffer),
      };

      const initmintMessage = {
        signers: [PubkeyUtil.fromHex(pubkey)],
        instructions: [initmintInstruction],
      };

      // Sign deposit message
      console.log("Requesting deposit signature...");
      const initmintMessageHash = Buffer.from(MessageUtil.hash(initmintMessage)).toString('hex');
      const initmintSignature = await window.unisat.signMessage(initmintMessageHash, "bip322-simple");
      const initmintSigBytes = new Uint8Array(Buffer.from(initmintSignature, 'base64')).slice(2);

      // Send deposit transaction
      const initmintRequest = {
        jsonrpc: "2.0",
        id: "deposit",
        method: "send_transaction",
        params: {
          version: 1,
          signatures: [Array.from(initmintSigBytes)],
          message: {
            signers: initmintMessage.signers.map(signer => Array.from(signer)),
            instructions: initmintMessage.instructions.map(instruction => ({
              program_id: [...instruction.program_id],
              accounts: instruction.accounts.map(account => ({
                pubkey: [...account.pubkey],
                is_signer: account.is_signer,
                is_writable: account.is_writable,
              })),
              data: [...instruction.data],
            })),
          }
        }
      };
      
      console.log("Sending deposit transaction...");

      let initialize_mint_instruction = {
        version: Date.now() >>> 0,
        signatures: [Array.from(initmintSigBytes)],
        message: {
          signers: initmintMessage.signers.map(signer => Array.from(signer)),
          instructions: initmintMessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id],
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey],
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data],
          })),
        }
      };
      console.log("Initialize Mint Instruction:", initialize_mint_instruction);


      // const response_init_mint = await fetch('/api/transaction/send', {
      //   method: "POST",
      //   headers: myHeaders,
      //   body: JSON.stringify(initialize_mint_instruction),
      //   redirect: "follow" as RequestRedirect,
      // });
      // const result = await response_init_mint.json();
      // console.log("INIT MINT Transaction Response:", result.data);
      
      // if (!response_init_mint.ok) {
      //   console.log(response_init_mint);
      //   throw new Error(`HTTP error! Status: ${response_init_mint.status}`);
      // }
      // await delay(10000);
      // console.log("sending processed tx");
      // const processed_tx_init_mint = await fetch(`/api/transaction/${result.data}`, {
      //   method: "GET",
      //   headers: myHeaders,
      //   redirect: "follow" as RequestRedirect,
      // });
      // console.log(processed_tx_init_mint)



      // const depositResponse = await fetch("http://localhost:9002/", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(depositRequest),
      // });

      // const depositResult = await depositResponse.json();
      // console.log("Deposit transaction response:", depositResult);

      // const prodepositResponse = await fetch("http://localhost:9002/", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(depositResult),
      // });

      // const prodepositResult = await depositResponse.json();
      // console.log("Deposit transaction response:", prodepositResult);
      // // Wait for transaction to be processed
      // await new Promise(resolve => setTimeout(resolve, 10000));\




      // INITIALIZE BALANCE INSTRUCTION



      

      const balindx = Buffer.from([1]);
      const init_bal_instruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(BAL_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: false,
          },  
          
        ],
        data: new Uint8Array(Array.from(balindx)),
      };
      const balmessage = {
        signers: [PubkeyUtil.fromHex(pubkey)],
        instructions: [init_bal_instruction],
      };
      const balMessageHash = Buffer.from(MessageUtil.hash(balmessage)).toString('hex');
      const balSignature = await window.unisat.signMessage(balMessageHash, "bip322-simple");
      const balSigBytes = new Uint8Array(Buffer.from(balSignature, 'base64')).slice(2);
      const initBalInstruction = {
        jsonrpc: "2.0",
        id: "init_bal_instruction",
        method: "send_transaction",
        params: {
          version: 1212,
          signatures: [Array.from(balSigBytes)],
          message: {
            signers: balmessage.signers.map(signer => Array.from(signer)),  
            instructions: balmessage.instructions.map(instruction => ({
              program_id: [...instruction.program_id],
              accounts: instruction.accounts.map(account => ({
                pubkey: [...account.pubkey],
                is_signer: account.is_signer,
                is_writable: account.is_writable,
              })),
              data: [...instruction.data],
            })),
          }
        }
      };
      const initialize_balance_instruction = {
        version: Date.now() >>> 0,
        signatures: [Array.from(balSigBytes)],
        message: {
          signers: balmessage.signers.map(signer => Array.from(signer)),
          instructions: balmessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id],
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey],
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data],
          })),
        }
      };
      console.log("Initialize Balance Instruction:", initialize_balance_instruction);
      // const balResponse = await fetch("http://localhost:9002/", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(initBalInstruction),
      // });

      // const balResult = await balResponse.json();
      // console.log("Deposit transaction response:", balResult);

      
      const response_init_bal = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(initialize_balance_instruction),
        redirect: "follow" as RequestRedirect,
      });
      const result_bal = await response_init_bal.json();
      console.log("Transaction Response:", result_bal.data);
      if (!response_init_bal.ok) {
        console.log(response_init_bal);
        throw new Error(`HTTP error! Status: ${response_init_bal.status}`);
      }
      // await delay(10000);
      // console.log("sending processed tx");
      // const processed_tx_init_bal = await fetch(`/api/transaction/${result_bal.data}`, {
      //   method: "GET",
      //   headers: myHeaders,
      //   redirect: "follow" as RequestRedirect,
      // });
      // console.log(processed_tx_init_bal)
      // Create mint instruction data
      const mintIndex = Buffer.from([2]);
      const mintData = Array.from(Buffer.concat([
        mintIndex,
        mintBuffer,
      ]));




      // Create MINT INSTRUCTION



      const mintInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(BAL_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(pubkey),
            is_signer: true,
            is_writable: false,
          },  
          
        ],
        data: new Uint8Array(mintData),
      };

      const mintMessage = {
        signers: [PubkeyUtil.fromHex(pubkey)],
        instructions: [mintInstruction],
      };

      // Sign mint message
      console.log("Requesting mint signature...");
      const mintMessageHash = Buffer.from(MessageUtil.hash(mintMessage)).toString('hex');
      const mintSignature = await window.unisat.signMessage(mintMessageHash, "bip322-simple");
      const mintSigBytes = new Uint8Array(Buffer.from(mintSignature, 'base64')).slice(2);
      //Maestro API
      // Send mint transaction
      const mintRequest = {
        jsonrpc: "2.0",
        id: "mint",
        method: "send_transaction",
        params: {
          version: 3,
          signatures: [Array.from(mintSigBytes)],
          message: {
            signers: mintMessage.signers.map(signer => Array.from(signer)),
            instructions: mintMessage.instructions.map(instruction => ({
              program_id: [...instruction.program_id],
              accounts: instruction.accounts.map(account => ({
                pubkey: [...account.pubkey],
                is_signer: account.is_signer,
                is_writable: account.is_writable,
              })),
              data: [...instruction.data],
            })),
          }
        }
      };

      // console.log("Sending mint transaction...");
      // const mintResponse = await fetch("http://localhost:9002/", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(mintRequest),
      // });

      // const mintResult = await mintResponse.json();
      // console.log("Mint transaction response:", mintResult);
      const mint_body = {
        version: Date.now() >>> 0,
        signatures: [Array.from(mintSigBytes)],
        message: {
          signers: mintMessage.signers.map(signer => Array.from(signer)),
          instructions: mintMessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id], // Convert Uint8Array to array
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey], // Convert Uint8Array to array
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data], // Convert Uint8Array to array
          }))
        }
      };
      console.log("Body:", mint_body);

      console.log("Sending transaction...");
      

    
      



   /* const acc_info = await fetch('/api/account/info', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify([...PubkeyUtil.fromHex(ACCOUNT_PUBKEY || '')]),
        redirect: "follow" as RequestRedirect,
      });
      console.log("Account Info:", acc_info);*/
    
      const response = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(mint_body),
        redirect: "follow" as RequestRedirect,
      });
      const result1 = await response.json();
      console.log("Transaction Response:", result1.data);

      
      if (!response.ok) {
        console.log(response);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      // await delay(10000);
      // console.log("sending processed tx");
      // const processed_tx = await fetch(`/api/transaction/${result1.data}`, {
      //   method: "GET",
      //   headers: myHeaders,
      //   redirect: "follow" as RequestRedirect,
      // });
      // console.log(processed_tx)



      // TRANSFER INSTRUCTION


      const transferIndex = Buffer.from([3]);
      const transfer = usbdAmount; // Example value, ensure it's within safe range
      const transferBuffer = Buffer.alloc(8);

      const lower32_transfer = mint >>> 0; // Lower 32 bits
      const upper32_transfer = Math.floor(transfer / 0x100000000) >>> 0; // Upper 32 bits

      transferBuffer.writeUInt32LE(lower32_transfer, 0); // Write lower 4 bytes
      transferBuffer.writeUInt32LE(upper32_transfer, 4); // Write upper 4 bytes
      const transferData = Array.from(Buffer.concat([
        transferIndex,
        transferBuffer,
      ]));
      const TransferInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY),
            is_signer: true,
            is_writable: true,
          },
          {
            pubkey: PubkeyUtil.fromHex(BAL_PUBKEY),
            is_signer: true,
            is_writable: true,
          },  
          {
            pubkey: PubkeyUtil.fromHex(RECE_PUBKEY),
            is_signer: true,
            is_writable: true,
          },  
          
        ],
        data: new Uint8Array(transferData),
      };

      const TransferMessage = {
        signers: [PubkeyUtil.fromHex(pubkey)],
        instructions: [TransferInstruction],
      };

      // Sign mint message
      console.log("Requesting mint signature...");
      const transferMessageHash = Buffer.from(MessageUtil.hash(TransferMessage)).toString('hex');
      const transferSignature = await window.unisat.signMessage(transferMessageHash, "bip322-simple");
      const transferSigBytes = new Uint8Array(Buffer.from(transferSignature, 'base64')).slice(2);

      const transferRequest = {
        jsonrpc: "2.0",
        id: "transfer",
        method: "send_transaction",
        params: {
          version: 3,
          signatures: [Array.from(transferSigBytes)],
          message: {
            signers: TransferMessage.signers.map(signer => Array.from(signer)),
            instructions: TransferMessage.instructions.map(instruction => ({
              program_id: [...instruction.program_id],
              accounts: instruction.accounts.map(account => ({
                pubkey: [...account.pubkey],
                is_signer: account.is_signer,
                is_writable: account.is_writable,
              })),
              data: [...instruction.data],
            })),
          }
        }
      };


      //local

      console.log("Sending mint transaction...");
      // const transferResponse = await fetch("http://localhost:9002/", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(transferRequest),
      // });
      // console.log("transfer response:", transferResponse);

      const transferbody = {
        version: Date.now() >>> 0,
        signatures: [Array.from(transferSigBytes)],
        message: {
          signers: TransferMessage.signers.map(signer => Array.from(signer)),
          instructions: TransferMessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id],
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey],
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data],
          }),
        ),
      }
    };
      console.log("Transfer Body:", transferbody);
      const transferResponse = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(transferbody),
        redirect: "follow" as RequestRedirect,
      });
      const result_transfer = await transferResponse.json();
      console.log("Transfer Response:", result_transfer.data);

    //   const acc_info = await fetch('/api/account/info', {
    //     method: "POST",
    //     headers: myHeaders,
    //     body: JSON.stringify([...PubkeyUtil.fromHex(BAL_PUBKEY || '')]),
    //     redirect: "follow" as RequestRedirect,
    //   });
      // console.log("Account Info:", acc_info);
      // const data_info = await acc_info.json();
      // console.log("Account Info:", data_info.data.data);
      // const token_balance = data_info.data.data;// Get the last 8 bytes
      // const balanceBytes = token_balance.slice(-8);
      
      // // Convert to little-endian Uint8Array
      // const balanceArray = new Uint8Array(balanceBytes);
      
      // // Use DataView to read as little-endian u64
      // const balance = new DataView(balanceArray.buffer).getBigUint64(0, true); // true = little-endian
      
      // console.log("Balance:", balance.toString());
      setFromAmount("");
      setToAmount("");

    } catch (error) {
      console.error("Transaction error:", error);
      alert("Error processing transaction. Please try again.");
    }
  };

  const formatRate = (rate: number | null): string => {
    if (!rate) return "Loading...";
    return `1 ${fromToken.symbol} = ${rate.toFixed(6)} ${toToken.symbol}`;
  };

  const handleWithdraw = async (amount: string | number , senderPubKey_hex: string, senderTaprootAddr: string) => {
    try {
      const parsedAmount = parseFloat(amount as string);
      
      //convert the amount to sats
      const amountInSatoshis = parsedAmount * 100000000;
      console.log(parsedAmount);
      if (!parsedAmount || isNaN(parsedAmount) || parsedAmount <= 0) {
        console.error("Invalid amount");
        return;
      }
  
      if (!senderPubKey || !receiverPubKey) {
        console.error("Sender or receiver public key missing");
        return;
      }
      const{txid,vout} = await getUtxo(BAL_WALLET); 
      console.log("UTXO Selected:", txid, vout);
      
      const walletPubkeyHex = await getWalletPubkey();
      const walletPubkeyBytes = Uint8Array.from(Buffer.from(walletPubkeyHex, "hex"));
  //
  // pub usbd_amount: u64,
  // pub btc_txid: [u8; 32], //for previous utxo
  // pub vout: u32, //for previous utxo
  // pub taproot_address: String,
      
  
      // Create instruction data
      const withdrawIndex = Buffer.from([5]);
      const withdrawBuffer = Buffer.alloc(8);
      const txidBuffer = Buffer.from(txid, "hex");
      const voutBuffer = Buffer.alloc(4);
      voutBuffer.writeUInt32LE(vout, 0);
      const xpub = await getxonlypubkey();
      const xpubBuffer = Buffer.from(xpub, "hex");
      const lower32 = parsedAmount >>> 0;
      const upper32 = Math.floor(parsedAmount / 0x100000000) >>> 0;
      
  
      withdrawBuffer.writeUInt32LE(lower32, 0);
      withdrawBuffer.writeUInt32LE(upper32, 4);
  
      const instructionData = Array.from(Buffer.concat([withdrawIndex, withdrawBuffer, txidBuffer, voutBuffer, xpubBuffer]));
  
      // Construct message
      const WithdrawInstruction = {
        program_id: PubkeyUtil.fromHex(PROGRAM_ID),
        accounts: [
          { pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY), is_signer: false, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(ACCOUNT_PUBKEY), is_signer: false, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(receiverPubKey), is_signer: true, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(BAL_PUBKEY), is_signer: true, is_writable: true },
          { pubkey: PubkeyUtil.fromHex(BAL_PUBKEY), is_signer: true, is_writable: true },
        ],
        data: new Uint8Array(instructionData),
      };
  
     
  
      
  
      console.log("🔏 Signing message via Unisat...");
    
      
      const WithdrawMessage = {
        signers: [PubkeyUtil.fromHex(walletPubkeyHex)],
        instructions: [WithdrawInstruction],
      };

      // Sign mint message
      console.log("Requesting mint signature...");
      const withdrawMessageHash = Buffer.from(MessageUtil.hash(WithdrawMessage)).toString('hex');
      const withdrawSignature = await window.unisat.signMessage(withdrawMessageHash, "bip322-simple");
      const withdrawSigBytes = new Uint8Array(Buffer.from(withdrawSignature, 'base64')).slice(2);
      // Build request payload
      const withdrawbody = {
        version: Date.now() >>> 0,
        signatures: [Array.from(withdrawSigBytes)],
        message: {
          signers: WithdrawMessage.signers.map(signer => Array.from(signer)),
          instructions: WithdrawMessage.instructions.map(instruction => ({
            program_id: [...instruction.program_id],
            accounts: instruction.accounts.map(account => ({
              pubkey: [...account.pubkey],
              is_signer: account.is_signer,
              is_writable: account.is_writable,
            })),
            data: [...instruction.data],
          }),
        ),
      }
    };
  
      console.log("📦 Sending transaction payload to API...");
      const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("api-key", "5QgNpmtuYt9Tm2UdZLk3SARF7RGtzg1i");
    const response1 = await fetch("/api/account/info", {
      method: "POST",
      headers: myHeaders,
      body: JSON.stringify([...PubkeyUtil.fromHex(BAL_PUBKEY)]),
      redirect: "follow" as RequestRedirect,
    });

    const data_info = await response1.json();
    const tokenData = data_info.data?.data;
    console.log("Token Data:", tokenData);
      const response = await fetch('/api/transaction/send', {
        method: "POST",
        headers: myHeaders,
        body: JSON.stringify(withdrawbody),
        redirect: "follow" as RequestRedirect,
      });
      const result = await response.json();
      console.log("✅ Withdraw complete:", result.data);
    } catch (error) {
      console.error("❌ Withdraw failed:", error);
    }
  };
//   return (
//     <>
//       <SwapContainer className="mint-container">
//         <SwapHeader className="mint-header">
//           <SwapTitle className="mint-title">Deposit</SwapTitle>
//         </SwapHeader>
//         <div className="balance-card-wrapper">
//   <div className="balance-card">
//     <h2 className="balance-title">Balance Account</h2>
//     <p className="balance-value">
//       Balance:{" "}
//       {balanceAccountBalance !== null ? balanceAccountBalance.toString() : "Loading..."}
//     </p>
//   </div>
//   <div className="balance-card">
//     <h2 className="balance-title">Receiver Account</h2>
//     <p className="balance-value">
//       Balance:{" "}
//       {receiverAccountBalance !== null ? receiverAccountBalance.toString() : "Loading..."}
//     </p>
//   </div>
// </div>



//         <TokenInput className="token-input">
//           <InputRow className="input-row">
//             <Input
//               className="input"
//               type="number"
//               placeholder="0.0"
//               value={fromAmount}
//               onChange={handleFromAmountChange}
//             />
//             <TokenSelect className="token-select" onClick={() => setIsSelectingFrom(true)}>
//               <TokenLogo className="token-logo" as="img" src={fromToken.logo} />
//               {fromToken.symbol}
//               ▼
//             </TokenSelect>
//           </InputRow>
//         </TokenInput>

//         <SwitchButton className="switch-button" onClick={handleSwitch}>
//           ↓
//         </SwitchButton>
        
//         <SwapHeader className="mint-header">
//           <SwapTitle className="mint-title">Borrow</SwapTitle>
//         </SwapHeader>
        
//         <TokenInput className="token-input">
//           <InputRow className="input-row">
//             <Input
//               className="input"
//               type="number"
//               placeholder="0.0"
//               value={toAmount}
//               readOnly
//             />
//             <TokenSelect className="token-select" onClick={() => setIsSelectingTo(true)}>
//               <TokenLogo className="token-logo" as="img" src={toToken.logo} />
//               {toToken.symbol}
//               ▼
//             </TokenSelect>
//           </InputRow>
//         </TokenInput>

//         <SwapButton
//           className="swap-button"
//           disabled={!walletConnected || !fromAmount}
//           onClick={handleSwap}
//         >
//           {!walletConnected
//             ? "Connect Wallet"
//             : !fromAmount
//               ? "Enter an amount"
//               : "Mint"}
//         </SwapButton>
//       </SwapContainer>

//       <TokenSelectModal
//         isOpen={isSelectingFrom}
//         onClose={() => setIsSelectingFrom(false)}
//         onSelect={setFromToken}
//         selectedToken={toToken}
//         otherToken={toToken}
//       />

//       <TokenSelectModal
//         isOpen={isSelectingTo}
//         onClose={() => setIsSelectingTo(false)}
//         onSelect={setToToken}
//         selectedToken={fromToken}
//         otherToken={fromToken}
//       />
//     </>
//   );
return (
  <div>
    {/* 🔘 Tab Controls */}
    <div className="tab-switcher">
      <button
        className={`tab-button ${activeTab === 'deposit' ? 'active' : ''}`}
        onClick={() => setActiveTab('deposit')}
      >
        Deposit
      </button>
      <button
        className={`tab-button ${activeTab === 'transfer' ? 'active' : ''}`}
        onClick={() => setActiveTab('transfer')}
      >
        Transfer
      </button>
      <button 
  className={`tab-button ${activeTab === 'withdraw' ? 'active' : ''}`}
  onClick={() => setActiveTab('withdraw')}
  disabled={btcBalForBalAccount === 0 || btcBalForBalAccount === null}
>
  Withdraw
</button>

    </div>

    {/* 🔹 Deposit Tab */}
    {activeTab === 'deposit' && (
      <SwapContainer className="mint-container">
        <SwapHeader className="mint-header">
          <SwapTitle className="mint-title">Deposit</SwapTitle>
        </SwapHeader>

        <div className="balance-card-wrapper">
          <div className="balance-card">
            <h2 className="balance-title">Sender Account</h2>
            <p className="balance-value">
              Balance:{" "}
              {balanceAccountBalance !== null
                ? balanceAccountBalance.toString()
                : "Loading..."}
            </p>
          </div>
          <div className="balance-card">
            <h2 className="balance-title">Receiver Account</h2>
            <p className="balance-value">
              Balance:{" "}
              {receiverAccountBalance !== null
                ? receiverAccountBalance.toString()
                : "Loading..."}
            </p>
          </div>
        </div>

        <TokenInput className="token-input">
          <InputRow className="input-row">
            <Input
              className="input"
              type="number"
              placeholder="Enter amount"
              value={fromAmount}
              onChange={handleFromAmountChange}
            />
            <TokenSelect
              className="token-select"
              onClick={() => setIsSelectingFrom(true)}
            >
              <TokenLogo className="token-logo" as="img" src={fromToken.logo} />
              {fromToken.symbol} ▼
            </TokenSelect>
          </InputRow>
        </TokenInput>

        <SwitchButton className="switch-button" onClick={handleSwitch}>
          ↓
        </SwitchButton>

        <SwapHeader className="mint-header">
          <SwapTitle className="mint-title">Borrow</SwapTitle>
        </SwapHeader>

        <TokenInput className="token-input">
          <InputRow className="input-row">
            <Input
              className="input"
              type="number"
              placeholder="0.0"
              value={toAmount}
              readOnly
            />
            <TokenSelect
              className="token-select"
              onClick={() => setIsSelectingTo(true)}
            >
              <TokenLogo className="token-logo" as="img" src={toToken.logo} />
              {toToken.symbol} ▼
            </TokenSelect>
          </InputRow>
        </TokenInput>

        <SwapButton
          className="swap-button"
          disabled={!walletConnected || !fromAmount}
          onClick={handleSwap}
        >
          {!walletConnected
            ? "Connect Wallet"
            : !fromAmount
            ? "Enter an amount"
            : "Mint"}
        </SwapButton>
      </SwapContainer>
    )}

    {/* 🔸 Transfer Tab */}
    {activeTab === 'transfer' && (
      
      <SwapContainer className="mint-container">
        <div className="transfer-card-wrapper">
          <div className="transfer-card">
            <h2 className="transfer-title">Transfer</h2>
            <div className="balance-card-wrapper">
          <div className="balance-card">
            <h2 className="balance-title">Sender Account</h2>
            <p className="balance-value">
              Balance:{" "}
              {balanceAccountBalance !== null
                ? balanceAccountBalance.toString()
                : "Loading..."}
            </p>
          </div>
          <div className="balance-card">
            <h2 className="balance-title">Receiver Account</h2>
            <p className="balance-value">
              Balance:{" "}
              {receiverAccountBalance !== null
                ? receiverAccountBalance.toString()
                : "Loading..."}
            </p>
          </div>
        </div>

        <div className="transfer-field">
  <label htmlFor="sender" className="transfer-label">Sender Public Key</label>
  <input
    type="text"
    id="sender"
    className="transfer-input"
    placeholder="Enter sender public key"
    value={senderPubKey}
    onChange={(e) => setSenderPubKey(e.target.value)}
  />
</div>

<div className="transfer-field">
  <label htmlFor="receiver" className="transfer-label">Receiver Public Key</label>
  <input
    type="text"
    id="receiver"
    className="transfer-input"
    placeholder="Enter receiver public key"
    value={receiverPubKey}
    onChange={(e) => setReceiverPubKey(e.target.value)}
  />
</div>

<div className="transfer-field">
  <label htmlFor="amount" className="transfer-label">Amount (USBD)</label>
  <input
    type="number"
    id="amount"
    className="transfer-input"
    placeholder="Enter amount"
    value={transferAmount}
    onChange={(e) => setTransferAmount(e.target.value)}
  />
</div>

<SwapButton
  className="swap-button"
  disabled={!senderPubKey || !receiverPubKey || !transferAmount}
  onClick={() => handleTransfer(transferAmount)}
>
  Transfer
</SwapButton>

          </div>
        </div>
      </SwapContainer>
    )}
      
      {/* 🔹 Withdraw Tab */  }
      {activeTab === 'withdraw' && (
  <SwapContainer className="mint-container">
    <div className="transfer-card-wrapper">
      <div className="transfer-card">
        <h2 className="transfer-title">Withdraw</h2>

        <div className="balance-card-wrapper">
          {/* USBD Token Balance */}
          <div className="balance-card">
            <h2 className="balance-title">USBD Token Balance</h2>
            <p className="balance-value">
              {senderUsbdBalance !== null ? `${senderUsbdBalance} USBD` : "Enter public key"}
            </p>
          </div>

          {/* BTC Balance for Taproot Address */}
          <div className="balance-card">
            <h2 className="balance-title">BTC (Testnet) Balance</h2>
            <p className="balance-value">
              {btcBalance !== null ? `${(btcBalance / 100_000_000).toFixed(8)} tBTC` : "Connect Unisat"}
            </p>
          </div>
        </div>

        {/* User Public Key Input */}
        <div className="transfer-field">
          <label htmlFor="pubkey" className="transfer-label">Your USBD Public Key</label>
          <input
            type="text"
            id="pubkey"
            className="transfer-input"
            placeholder="Enter your token account public key"
            value={senderPubKey}
            onChange={(e) => setSenderPubKey(e.target.value)}
          />
        </div>

        {/* Taproot Address (readonly from Unisat) */}
        <div className="transfer-field">
          <label htmlFor="taproot" className="transfer-label">Your Taproot Address (Testnet)</label>
          <input
            type="text"
            id="taproot"
            className="transfer-input"
            value={taprootAddress}
            onChange={(e) => setTaprootAddress(e.target.value)}
          />
        </div>

        {/* Withdraw Amount */}
        <div className="transfer-field">
          <label htmlFor="amount" className="transfer-label">Withdraw Amount (USBD)</label>
          <input
            type="number"
            id="amount"
            className="transfer-input"
            placeholder="Enter amount to withdraw"
            value={withdrawAmount}
            onChange={(e) => {
              const val = e.target.value;
              if (Number(val) <= Number(senderUsbdBalance)) {
                setWithdrawAmount(val);
              }
              else{
              alert("Insufficient balance: Try again Later");}

            }}
          />
          {Number(withdrawAmount) > senderUsbdBalance ||
            convertUSBDToBTC(Number(withdrawAmount)).sats <= Number(btcBalFromGetVal) ||
            convertUSBDToBTC(Number(withdrawAmount)).sats <= Number(btcBalForBalAccount) && (
  <p className="error-text">Amount exceeds available balance</p>
)}

        </div>

        {/* Withdraw Button */}
        <SwapButton
          className="swap-button"
          disabled={!senderPubKey || !taprootAddress || !withdrawAmount}
          onClick={() => handleWithdraw(Number(withdrawAmount), senderPubKey, taprootAddress)}
        >
          Withdraw
        </SwapButton>
      </div>
    </div>
  </SwapContainer>
)}

    {/* 🔽 Token Modals */}
    <TokenSelectModal
      isOpen={isSelectingFrom}
      onClose={() => setIsSelectingFrom(false)}
      onSelect={setFromToken}
      selectedToken={toToken}
      otherToken={toToken}
    />

    <TokenSelectModal
      isOpen={isSelectingTo}
      onClose={() => setIsSelectingTo(false)}
      onSelect={setToToken}
      selectedToken={fromToken}
      otherToken={fromToken}
    />
  </div>
);




 
  
  
};

export default Mint;
