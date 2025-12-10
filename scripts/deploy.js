
const hre = require("hardhat");

async function main() {
  console.log("Desplegando MatrixStaking...");

  // Dirección del token MTX (Decimales: 18)
  const TOKEN_ADDRESS = "0xa8cA7dB1a01f5622E8E2d8714b0A3B9D5A3cDc65";
  
  const MatrixStaking = await hre.ethers.getContractFactory("MatrixStaking");
  const staking = await MatrixStaking.deploy(TOKEN_ADDRESS);

  await staking.deployed();

  console.log("MatrixStaking desplegado en:", staking.address);
  console.log("APY inicial:", await staking.currentAPY(), "basis points");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
