
const hre = require("hardhat");

async function main() {
  console.log("Desplegando MatrixStaking con World ID...");

  // Dirección del token MTX (Decimales: 18)
  const TOKEN_ADDRESS = "0xa8cA7dB1a01f5622E8E2d8714b0A3B9D5A3cDc65";
  
  // World ID Router para World Chain Mainnet
  const WORLD_ID_ADDRESS = "0x42FF98C4E85212a5D31358ACbFe76a621b50fC02";
  
  // Dirección del owner desde variables de entorno (Secrets)
  const OWNER_ADDRESS = process.env.OWNER_ADDRESS;
  
  if (!OWNER_ADDRESS) {
    throw new Error("OWNER_ADDRESS no está configurado en Secrets");
  }
  
  const MatrixStaking = await hre.ethers.getContractFactory("MatrixStaking");
  const staking = await MatrixStaking.deploy(TOKEN_ADDRESS, WORLD_ID_ADDRESS, OWNER_ADDRESS);

  await staking.deployed();

  console.log("✅ MatrixStaking desplegado en:", staking.address);
  console.log("🪙 Token MTX:", TOKEN_ADDRESS);
  console.log("🌍 World ID Router:", WORLD_ID_ADDRESS);
  console.log("📊 APY inicial:", await staking.currentAPY(), "basis points");
  console.log("\n🔐 App ID para verificación: app_f84357b08826b22ace9ea93d03aef932");
  console.log("\nRecuerda configurar tu App ID en el portal de Worldcoin:");
  console.log("1. Ve a https://developer.worldcoin.org");
  console.log("2. Selecciona tu app: app_f84357b08826b22ace9ea93d03aef932");
  console.log("3. Configura el Action ID: 'matrix-staking-verification'");
  console.log("4. Habilita las redes donde vas a deployar");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
