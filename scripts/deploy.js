
const hre = require("hardhat");

async function main() {
  console.log("Desplegando MatrixStaking...");

  // Aquí debes poner la dirección del token que quieres usar para staking
  const TOKEN_ADDRESS = "TU_TOKEN_ADDRESS_AQUI";
  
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
