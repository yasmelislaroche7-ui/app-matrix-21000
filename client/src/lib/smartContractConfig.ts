/**
 * Smart Contract Configuration
 * 
 * INSTRUCCIONES PARA DESPLEGAR:
 * 1. cd foundry-bot-contracts
 * 2. forge build
 * 3. forge create --rpc-url https://worldchain-sepolia.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn \
 *    --private-key TU_PRIVATE_KEY \
 *    src/TradingBotProtocol.sol:TradingBotProtocol \
 *    --constructor-args USDC_ADDRESS WLD_ADDRESS OWNER_ADDRESS
 * 4. Copiar la dirección del contrato desplegado aquí
 */

export const CONTRACT_ADDRESS = "0x..."; // Reemplazar con la dirección desplegada
export const CHAIN_CONFIG = {
  chainId: 480,
  name: "World Chain Mainnet",
  rpcUrl: "https://worldchain-mainnet.g.alchemy.com/public",
};
export const TOKEN_ADDRESSES = {
  WLD: "0x2cFc85d8E48F8EAB294be644d9E25C3030863003",
  USDC: "0x79A02482A880bCE3F13E09da970dC34dB4cD24D1",
  WETH: "0x4200000000000000000000000000000000000006",
  SUSHI: "0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b", // Token SUSHI correcto de MiniApp Worldcoin
};
export const OWNER_ADDRESS = "0x7A910dcea4f82D998ccE147dB4c1d63EAaCDB801";
