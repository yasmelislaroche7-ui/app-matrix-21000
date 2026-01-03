'use client';
import { useState, useEffect } from 'react';
import {
  connectWorldWallet,
  getStakingContract,
  getMatrixTokenContract,
  formatNumber,
  formatDate,
  checkWorldcoinVerification,
  completeWorldcoinVerification,
  getExplorerLink,
  verifyRpcConnection,
  MATRIX_TOKEN_CONFIG,
  STAKING_CONTRACT_ADDRESS
} from '../lib/worldchain';

export default function MatrixStakingApp() {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<any>(null);
  const [stakingContract, setStakingContract] = useState<any>(null);
  const [tokenContract, setTokenContract] = useState<any>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const [userData, setUserData] = useState({
    staked: '0.0000',
    pending: '0.0000',
    unlockTime: 'N/A',
    lastUpdate: 'N/A',
    tokenBalance: '0.0000',
    allowance: '0.0000',
  });
  
  const [contractData, setContractData] = useState({
    apr: '0',
    totalStaked: '0.0000',
    availableRewards: '0.0000',
  });
  
  const [stakeAmount, setStakeAmount] = useState<string>('');
  const [unstakeAmount, setUnstakeAmount] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      verifyRpcConnection().then((isRpcOk) => {
        if (!isRpcOk) alert('⚠️ El RPC no funciona. La app puede tener limitaciones.');
      });

      const ethereum = (window as any).ethereum;
      if (ethereum) {
        setProvider(ethereum);
        setStakingContract(getStakingContract(ethereum));
        setTokenContract(getMatrixTokenContract(ethereum));
      }
    }
  }, []);

  useEffect(() => {
    if (account && stakingContract && tokenContract) {
      loadAllData();
      checkVerificationStatus();
    }
  }, [account, stakingContract, tokenContract]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [userInfo, tokenBalance, allowance] = await Promise.all([
        stakingContract.methods.getUserInfo(account).call(),
        tokenContract.methods.balanceOf(account).call(),
        tokenContract.methods.allowance(account, STAKING_CONTRACT_ADDRESS).call()
      ]);

      const [apr, totalStaked, contractInfo] = await Promise.all([
        stakingContract.methods.apr().call(),
        stakingContract.methods.totalStaked().call(),
        stakingContract.methods.getContractInfo().call()
      ]);

      setUserData({
        staked: formatNumber(userInfo.staked),
        pending: formatNumber(userInfo.pending),
        unlockTime: formatDate(userInfo.unlockTime),
        lastUpdate: formatDate(userInfo.lastUpdate),
        tokenBalance: formatNumber(tokenBalance),
        allowance: formatNumber(allowance),
      });

      setContractData({
        apr: `${formatNumber(apr, 0)}%`,
        totalStaked: formatNumber(totalStaked),
        availableRewards: formatNumber(contractInfo.availableRewards),
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('No se pudieron cargar los datos. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkVerificationStatus = async () => {
    if (!account) return;
    const verified = await checkWorldcoinVerification(account);
    setIsVerified(verified);
  };

  const handleConnect = async () => {
    const acc = await connectWorldWallet();
    if (acc) setAccount(acc);
  };

  const handleVerify = async () => {
    if (!account) return;
    setIsLoading(true);
    const success = await completeWorldcoinVerification(account);
    if (success) setIsVerified(true);
    setIsLoading(false);
  };

  const handleStake = async () => {
    if (!account || !stakeAmount || Number(stakeAmount) <= 0) {
      alert('Ingresa un monto válido para stakear');
      return;
    }
    if (isVerified === false) {
      alert('Completa la verificación única primero');
      return;
    }
    if (isVerified === null) {
      alert('Espera a que se compruebe el estado de verificación');
      return;
    }

    setIsLoading(true);
    try {
      const amountWei = (Number(stakeAmount) * 10 ** MATRIX_TOKEN_CONFIG.decimals).toString();
      
      const currentAllowance = await tokenContract.methods.allowance(account, STAKING_CONTRACT_ADDRESS).call();
      if (Number(currentAllowance) < Number(amountWei)) {
        await tokenContract.methods.approve(STAKING_CONTRACT_ADDRESS, amountWei).send({ from: account });
        alert('Aprobación concedida. Esperando confirmación...');
      }

      const tx = await stakingContract.methods.stake(amountWei).send({ from: account });
      alert(`Staking exitoso! Revisa en el explorador: ${getExplorerLink(tx.transactionHash, 'tx')}`);
      setStakeAmount('');
      loadAllData();
    } catch (error) {
      console.error('Error al stakear:', error);
      alert(`Error al stakear: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnstake = async () => {
    if (!account || !unstakeAmount || Number(unstakeAmount) <= 0) {
      alert('Ingresa un monto válido para retirar');
      return;
    }

    setIsLoading(true);
    try {
      const amountWei = (Number(unstakeAmount) * 10 ** MATRIX_TOKEN_CONFIG.decimals).toString();
      const tx = await stakingContract.methods.unstake(amountWei).send({ from: account });
      alert(`Retiro exitoso! Revisa en el explorador: ${getExplorerLink(tx.transactionHash, 'tx')}`);
      setUnstakeAmount('');
      loadAllData();
    } catch (error) {
      console.error('Error al retirar:', error);
      alert(`Error al retirar: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!account) return;

    setIsLoading(true);
    try {
      const tx = await stakingContract.methods.claim().send({ from: account });
      alert(`Recompensas reclamadas! Revisa en el explorador: ${getExplorerLink(tx.transactionHash, 'tx')}`);
      loadAllData();
    } catch (error) {
      console.error('Error al reclamar recompensas:', error);
      alert(`Error al reclamar: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">MATRIX STAKING - WORLDCHAIN</h1>

      <div className="text-center mb-8">
        {account ? (
          <div>
            <p className="mb-2">Conectado como:</p>
            <a 
              href={getExplorerLink(account)} 
              target="_blank" 
              rel="noopener noreferrer"
              className="link"
            >
              {account.slice(0, 6)}...{account.slice(-4)}
            </a>
          </div>
        ) : (
          <button className="button" onClick={handleConnect}>
            Conectar Wallet de World App
          </button>
        )}
      