
const hre = require("hardhat");

async function main() {
  console.log("🚀 Desplegando MatrixStaking en World Chain Mainnet (Chain ID: 480)...");
  console.log("📡 Red:", hre.network.name);
  console.log("🔗 Chain ID:", hre.network.config.chainId);
  
  // Verificar que estamos en la red correcta
  if (hre.network.config.chainId !== 480) {
    throw new Error(`❌ Chain ID incorrecto. Esperado: 480, Actual: ${hre.network.config.chainId}`);
  }

  // Dirección del token MTX (Decimals: 18)
  const TOKEN_ADDRESS = "0xa8cA7dB1a01f5622E8E2d8714b0A3B9D5A3cDc65";
  
  // World ID Router para World Chain Mainnet
  const WORLD_ID_ADDRESS = "0x42FF98C4E85212a5D31358ACbFe76a621b50fC02";
  
  // Dirección del owner desde variables de entorno (Secrets)
  const OWNER_ADDRESS = process.env.OWNER_ADDRESS;
  
  if (!OWNER_ADDRESS) {
    throw new Error("❌ OWNER_ADDRESS no está configurado en Secrets");
  }

  console.log("\n📋 Configuración:");
  console.log("  Token MTX:", TOKEN_ADDRESS);
  console.log("  World ID:", WORLD_ID_ADDRESS);
  console.log("  Owner:", OWNER_ADDRESS);
  
  // Obtener el signer
  const [deployer] = await hre.ethers.getSigners();
  console.log("\n👤 Desplegando con la cuenta:", deployer.address);
  
  const balance = await deployer.getBalance();
  console.log("💰 Balance:", hre.ethers.utils.formatEther(balance), "WLD");
  
  if (balance.eq(0)) {
    throw new Error("❌ La wallet no tiene fondos de WLD para pagar el gas");
  }
  
  console.log("\n⏳ Compilando contrato...");
  const MatrixStaking = await hre.ethers.getContractFactory("MatrixStaking");
  
  console.log("📤 Desplegando contrato...");
  const staking = await MatrixStaking.deploy(TOKEN_ADDRESS, WORLD_ID_ADDRESS, OWNER_ADDRESS);

  console.log("⏳ Esperando confirmación...");
  await staking.deployed();

  console.log("\n✅ ¡MatrixStaking desplegado exitosamente en MAINNET!");
  console.log("📍 Dirección del contrato:", staking.address);
  console.log("🪙 Token MTX:", TOKEN_ADDRESS);
  console.log("🌍 World ID Router:", WORLD_ID_ADDRESS);
  console.log("👤 Owner:", OWNER_ADDRESS);
  
  const apy = await staking.currentAPY();
  console.log("📊 APY inicial:", apy.toString(), "basis points (", apy.toNumber() / 100, "%)");
  
  console.log("\n🔐 Configuración de World ID:");
  console.log("  App ID: app_f84357b08826b22ace9ea93d03aef932");
  console.log("  Action ID: matrix-staking-verification");
  console.log("\n📝 Próximos pasos:");
  console.log("1. Ve a https://developer.worldcoin.org");
  console.log("2. Configura el Action ID en tu app");
  console.log("3. Verifica el contrato en World Chain Explorer");
  console.log("4. ¡Empieza a hacer staking con MTX!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error durante el deploy:");
    console.error(error);
    process.exit(1);
  });
