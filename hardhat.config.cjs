
require("@nomiclabs/hardhat-ethers");
require('dotenv').config();

// Validar que las variables de entorno estén configuradas
if (!process.env.WORLDCHAIN_RPC_URL) {
  console.error("⚠️  WORLDCHAIN_RPC_URL no está configurado en Secrets");
}

if (!process.env.WORLDCHAIN_PRIVATE_KEY) {
  console.error("⚠️  WORLDCHAIN_PRIVATE_KEY no está configurado en Secrets");
}

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    worldchain: {
      url: process.env.WORLDCHAIN_RPC_URL || "https://worldchain-mainnet.g.alchemy.com/v2/bVo646pb8L7_W_nahCoqW",
      accounts: process.env.WORLDCHAIN_PRIVATE_KEY ? [process.env.WORLDCHAIN_PRIVATE_KEY] : [],
      chainId: 4801,
      timeout: 60000,
      gas: "auto",
      gasPrice: "auto"
    }
  }
};
