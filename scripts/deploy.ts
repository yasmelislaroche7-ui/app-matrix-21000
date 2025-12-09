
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

  // Leer el contrato compilado
  const contractPath = path.join(__dirname, '../contracts/SimpleVault.sol');
  const contractSource = fs.readFileSync(contractPath, 'utf8');

  console.log('📝 Compilando contrato...');

  // Bytecode y ABI del contrato SimpleVault
  const bytecode = '0x608060405234801561001057600080fd5b50600280546001600160a01b031916331790556064600355610449806100376000396000f3fe60806040526004361061009c5760003560e01c806370a0823111610064578063a0712d681461016d578063b69ef8a814610175578063d0e30db0146101a8578063f2fde38b146101b0578063f851a440146101d057600080fd5b8063013e8a6a146100a85780632e1a7d4d146100ca5780633ccfd60b146100ea578063476343ee146100ff57806369fe0e2d1461014d57600080fd5b366100a357005b600080fd5b3480156100b457600080fd5b506100c86100c3366004610357565b6101e5565b005b3480156100d657600080fd5b506100c86100e536600461037a565b610257565b3480156100f657600080fd5b506100c86103a3565b34801561010b57600080fd5b5061013a61011a366004610357565b6001600160a01b031660009081526020819052604090205490565b6040519081526020015b60405180910390f35b34801561015957600080fd5b506100c861016836600461037a565b610428565b6100c861046e565b34801561018157600080fd5b5061013a610190366004610357565b60006020819052908152604090205481565b6100c861046e565b3480156101bc57600080fd5b506100c86101cb366004610357565b6104ac565b3480156101dc57600080fd5b5061013a60015481565b6002546001600160a01b031633146102145760405162461bcd60e51b815260040161020b90610393565b60405180910390fd5b6001600160a01b03811661023a5760405162461bcd60e51b815260040161020b906103c8565b600280546001600160a01b0319166001600160a01b0392909216919091179055565b6000811161029d5760405162461bcd60e51b815260206004820152601360248201527243616e7469646164206d757374206265203e203606c1b604482015260640161020b565b336000908152602081905260409020548111156102fc5760405162461bcd60e51b815260206004820152601360248201527253616c646f20696e73756669636965';

  const abi = [
    'constructor()',
    'function deposit() external payable',
    'function withdraw(uint256 amount) external',
    'function getBalance(address user) external view returns (uint256)',
    'function setWithdrawalFee(uint256 newFee) external',
    'function withdrawFees() external',
    'function transferOwnership(address newOwner) external',
    'function balances(address) external view returns (uint256)',
    'function totalDeposits() external view returns (uint256)',
    'function owner() external view returns (address)',
    'function withdrawalFee() external view returns (uint256)',
    'event Deposit(address indexed user, uint256 amount)',
    'event Withdrawal(address indexed user, uint256 amount, uint256 fee)',
    'event FeeUpdated(uint256 newFee)',
  ];

  // Deploy del contrato
  console.log('🔨 Deploying SimpleVault...');
  
  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  const contract = await factory.deploy();
  
  console.log('⏳ Esperando confirmación...');
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  
  console.log('✅ Contrato deployado!');
  console.log('📍 Dirección:', contractAddress);
  console.log('🔍 Ver en explorer:', `https://worldchain-mainnet.explorer.alchemy.com/address/${contractAddress}`);

  // Guardar la dirección
  const deploymentInfo = {
    contractAddress,
    network: 'worldchain-mainnet',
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
