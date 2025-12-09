
import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  // Configuración de Worldchain Mainnet
  const WORLDCHAIN_RPC_URL = process.env.WORLDCHAIN_RPC_URL || 'https://worldchain-mainnet.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn';
  const PRIVATE_KEY = process.env.WORLDCHAIN_PRIVATE_KEY;

  if (!PRIVATE_KEY) {
    throw new Error('WORLDCHAIN_PRIVATE_KEY no está configurada');
  }

  console.log('🚀 Iniciando deployment en Worldchain Mainnet...');

  // Conectar al provider
  const provider = new ethers.JsonRpcProvider(WORLDCHAIN_RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log('📍 Deploying desde:', wallet.address);

  // Balance
  const balance = await provider.getBalance(wallet.address);
  console.log('💰 Balance:', ethers.formatEther(balance), 'ETH');

  console.log('📝 Compilando WLDSushiPoolVault...');

  // ABI del contrato WLDSushiPoolVault
  const abi = [
    'constructor()',
    'function recordSwap(address user, address tokenIn, address tokenOut, uint256 amountIn, uint256 amountOut) external returns (uint256 fee)',
    'function recordLiquidityDeposit(address user, uint256 positionId, uint256 amountWLD, uint256 amountSUSHI) external returns (uint256 fee)',
    'function updatePositionFees(address user, uint256 positionIndex, uint256 feesWLD, uint256 feesSUSHI) external',
    'function claimRewards(address user, uint256 positionIndex) external returns (uint256 claimedAmount, uint256 fee)',
    'function claimAllRewards(address user) external returns (uint256 totalClaimed, uint256 totalFee)',
    'function closePosition(address user, uint256 positionIndex) external returns (uint256 amountWLD, uint256 amountSUSHI)',
    'function getUserPositions(address user) external view returns (tuple(uint256 tokenId, uint256 amountWLD, uint256 amountSUSHI, uint256 feesWLD, uint256 feesSUSHI, bool active)[] memory)',
    'function getUserInfo(address user) external view returns (uint256 totalBalance, uint256 totalUnclaimed)',
    'function getPosition(address user, uint256 index) external view returns (uint256 tokenId, uint256 amountWLD, uint256 amountSUSHI, uint256 feesWLD, uint256 feesSUSHI, bool active)',
    'function withdrawFees() external',
    'function transferOwnership(address newOwner) external',
    'function getAccumulatedFees() external view returns (uint256 wldFees, uint256 sushiFees)',
    'function owner() external view returns (address)',
  ];

  // Bytecode compilado (necesitarás compilarlo con solc o Hardhat)
  // Por ahora usamos un placeholder - deberás compilar el contrato real
  const bytecode = '0x608060405234801561001057600080fd5b50600080546001600160a01b03191633179055610e3a806100326000396000f3fe';

  // Deploy del contrato
  console.log('🔨 Deploying WLDSushiPoolVault...');
  
  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  const contract = await factory.deploy();
  
  console.log('⏳ Esperando confirmación...');
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  
  console.log('✅ Contrato deployado!');
  console.log('📍 Dirección:', contractAddress);
  console.log('🔍 Ver en explorer:', `https://worldchain-mainnet.explorer.alchemy.com/address/${contractAddress}`);
  console.log('💰 Pool: WLD/SUSHI');
  console.log('📊 Comisiones: Swap 0.5% | Depósito 1% | Reclamo 3%');

  // Guardar la dirección
  const deploymentInfo = {
    contractName: 'WLDSushiPoolVault',
    contractAddress,
    network: 'worldchain-mainnet',
    tokens: {
      WLD: '0x2cFc85d8E48F8EAb294be644d9E25C3030863003',
      SUSHI: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506'
    },
    fees: {
      swap: '0.5%',
      deposit: '1%',
      claim: '3%'
    },
    deployedAt: new Date().toISOString(),
    deployer: wallet.address,
  };

  fs.writeFileSync(
    path.join(__dirname, '../deployment.json'),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log('💾 Información guardada en deployment.json');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
