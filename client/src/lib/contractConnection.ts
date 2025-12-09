
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CHAIN_CONFIG, TOKEN_ADDRESSES } from './smartContractConfig';

// ABI simplificado para wallet normal (sin roles, directo desde el usuario)
const TRADING_BOT_ABI = [
  'function deposit(uint256 amount) external',
  'function withdraw(uint256 amount) external',
  'function claimRewards(uint256 amount) external',
  'function swap(address tokenIn, address tokenOut, uint256 amount) external',
  'function getUserBalance(address user) external view returns (uint256)',
  'function getUserRewards(address user) external view returns (uint256)',
  'function getCommissionStats() external view returns (tuple(uint256 total, uint256 fromDeposits, uint256 fromWithdrawals, uint256 fromRewards, uint256 fromSwaps))',
  'event Deposit(address indexed user, uint256 amount, uint256 commission)',
  'event Withdrawal(address indexed user, uint256 amount, uint256 commission)',
  'event RewardsClaimed(address indexed user, uint256 amount, uint256 commission)',
  'event SwapExecuted(address indexed user, address tokenIn, address tokenOut, uint256 amount, uint256 commission)',
];

// ABI para tokens ERC20
const ERC20_ABI = [
  'function approve(address spender, uint256 amount) public returns (bool)',
  'function allowance(address owner, address spender) public view returns (uint256)',
  'function balanceOf(address account) public view returns (uint256)',
  'function decimals() public view returns (uint8)',
];

export class ContractConnection {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.Signer | null = null;
  private contract: ethers.Contract | null = null;

  /**
   * Conectar a la wallet del usuario
   */
  async connect(): Promise<boolean> {
    if (!window.ethereum) {
      throw new Error('MetaMask no está instalado');
    }

    try {
      // Solicitar acceso a la wallet
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      // Verificar que estamos en la red correcta
      const network = await this.provider.getNetwork();
      if (Number(network.chainId) !== CHAIN_CONFIG.chainId) {
        await this.switchNetwork();
      }

      // Conectar al contrato
      if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== '0x...') {
        this.contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          TRADING_BOT_ABI,
          this.signer
        );
      }

      return true;
    } catch (error) {
      console.error('Error al conectar:', error);
      return false;
    }
  }

  /**
   * Cambiar a World Chain Sepolia
   */
  async switchNetwork(): Promise<void> {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${CHAIN_CONFIG.chainId.toString(16)}` }],
      });
    } catch (switchError: any) {
      // Si la red no existe, agregarla
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: `0x${CHAIN_CONFIG.chainId.toString(16)}`,
              chainName: CHAIN_CONFIG.name,
              nativeCurrency: {
                name: 'Ether',
                symbol: 'ETH',
                decimals: 18,
              },
              rpcUrls: [CHAIN_CONFIG.rpcUrl],
              blockExplorerUrls: ['https://worldchain-sepolia.explorer.alchemy.com/'],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  /**
   * Obtener balance del usuario
   */
  async getUserBalance(userAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contrato no conectado');
    }

    const balance = await this.contract.getUserBalance(userAddress);
    return ethers.formatUnits(balance, 6); // USDC tiene 6 decimales
  }

  /**
   * Obtener recompensas pendientes
   */
  async getUserRewards(userAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contrato no conectado');
    }

    const rewards = await this.contract.getUserRewards(userAddress);
    return ethers.formatUnits(rewards, 18); // WLD tiene 18 decimales
  }

  /**
   * Procesar depósito (wallet normal)
   */
  async deposit(amount: string): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract || !this.signer) {
      throw new Error('Contrato no conectado');
    }

    const amountWei = ethers.parseUnits(amount, 6); // USDC 6 decimales

    // Aprobar USDC primero
    const usdcContract = new ethers.Contract(
      TOKEN_ADDRESSES.USDC,
      ERC20_ABI,
      this.signer
    );

    // Verificar allowance actual
    const userAddress = await this.signer.getAddress();
    const currentAllowance = await usdcContract.allowance(userAddress, CONTRACT_ADDRESS);
    
    // Solo aprobar si es necesario
    if (currentAllowance < amountWei) {
      const approveTx = await usdcContract.approve(CONTRACT_ADDRESS, amountWei);
      await approveTx.wait();
    }

    // Procesar depósito directamente desde la wallet del usuario
    const tx = await this.contract.deposit(amountWei);
    return tx;
  }

  /**
   * Procesar retiro (wallet normal)
   */
  async withdraw(amount: string): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract || !this.signer) {
      throw new Error('Contrato no conectado');
    }

    const amountWei = ethers.parseUnits(amount, 6);

    // Retiro directo desde la wallet del usuario
    const tx = await this.contract.withdraw(amountWei);
    return tx;
  }

  /**
   * Reclamar recompensas (wallet normal)
   */
  async claimRewards(amount: string): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract || !this.signer) {
      throw new Error('Contrato no conectado');
    }

    const amountWei = ethers.parseUnits(amount, 18); // WLD 18 decimales

    // Claim directo desde la wallet del usuario
    const tx = await this.contract.claimRewards(amountWei);
    return tx;
  }

  /**
   * Procesar swap (wallet normal)
   */
  async swap(tokenIn: string, tokenOut: string, amount: string, decimals: number = 18): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract || !this.signer) {
      throw new Error('Contrato no conectado');
    }

    const amountWei = ethers.parseUnits(amount, decimals);

    // Aprobar token de entrada
    const tokenInContract = new ethers.Contract(tokenIn, ERC20_ABI, this.signer);
    const userAddress = await this.signer.getAddress();
    const currentAllowance = await tokenInContract.allowance(userAddress, CONTRACT_ADDRESS);
    
    if (currentAllowance < amountWei) {
      const approveTx = await tokenInContract.approve(CONTRACT_ADDRESS, amountWei);
      await approveTx.wait();
    }

    // Ejecutar swap directamente desde la wallet del usuario
    const tx = await this.contract.swap(tokenIn, tokenOut, amountWei);
    return tx;
  }

  /**
   * Obtener balance de un token específico
   */
  async getTokenBalance(tokenAddress: string, userAddress: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider no conectado');
    }

    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);
    const balance = await tokenContract.balanceOf(userAddress);
    const decimals = await tokenContract.decimals();
    
    return ethers.formatUnits(balance, decimals);
  }

  /**
   * Obtener estadísticas de comisiones
   */
  async getCommissionStats(): Promise<{
    total: string;
    fromDeposits: string;
    fromWithdrawals: string;
    fromRewards: string;
    fromSwaps: string;
  }> {
    if (!this.contract) {
      throw new Error('Contrato no conectado');
    }

    const stats = await this.contract.getCommissionStats();
    
    return {
      total: ethers.formatUnits(stats.total, 6),
      fromDeposits: ethers.formatUnits(stats.fromDeposits, 6),
      fromWithdrawals: ethers.formatUnits(stats.fromWithdrawals, 6),
      fromRewards: ethers.formatUnits(stats.fromRewards, 18),
      fromSwaps: ethers.formatUnits(stats.fromSwaps, 6),
    };
  }

  /**
   * Escuchar eventos del contrato
   */
  onDeposit(callback: (user: string, amount: string, commission: string) => void): void {
    if (!this.contract) return;

    this.contract.on('Deposit', (user, amount, commission) => {
      callback(
        user,
        ethers.formatUnits(amount, 6),
        ethers.formatUnits(commission, 6)
      );
    });
  }

  onWithdrawal(callback: (user: string, amount: string, commission: string) => void): void {
    if (!this.contract) return;

    this.contract.on('Withdrawal', (user, amount, commission) => {
      callback(
        user,
        ethers.formatUnits(amount, 6),
        ethers.formatUnits(commission, 6)
      );
    });
  }

  /**
   * Obtener dirección del usuario conectado
   */
  async getUserAddress(): Promise<string | null> {
    if (!this.signer) return null;
    return await this.signer.getAddress();
  }

  /**
   * Verificar si el contrato está desplegado
   */
  isContractDeployed(): boolean {
    return CONTRACT_ADDRESS !== '0x...';
  }
}

// Instancia singleton
export const contractConnection = new ContractConnection();

// Type declarations para window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
