'use client';
import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import {
  formatNumber,
  formatDate,
  verifyRpcConnection,
  STAKING_CONTRACT_ADDRESS,
  getProvider
} from '../lib/worldchain';
import { MATRIX_STAKING_ABI } from '../lib/abi';

export default function MatrixStakingApp() {
  const [account, setAccount] = useState<string | null>(null);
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
    apr: '0%',
    totalStaked: '0.0000',
    availableRewards: '0.0000',
  });
  
  const [stakeAmount, setStakeAmount] = useState<string>('');

  useEffect(() => {
    verifyRpcConnection().then((isRpcOk) => {
      if (!isRpcOk) console.warn('⚠️ RPC Connection issue');
    });
  }, []);

  const loadAllData = async (userAddress: string) => {
    setIsLoading(true);
    try {
      const provider = getProvider();
      const contract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, MATRIX_STAKING_ABI, provider);
      
      const [userInfo, apr, totalStaked, contractInfo] = await Promise.all([
        contract.getUserInfo(userAddress),
        contract.apr(),
        contract.totalStaked(),
        contract.getContractInfo()
      ]);

      setUserData({
        staked: formatNumber(userInfo[0]),
        pending: formatNumber(userInfo[1]),
        unlockTime: formatDate(userInfo[2]),
        lastUpdate: formatDate(userInfo[3]),
        tokenBalance: "0.0000",
        allowance: "0.0000",
      });

      setContractData({
        apr: `${apr.toString()}%`,
        totalStaked: formatNumber(totalStaked),
        availableRewards: formatNumber(contractInfo[2]),
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
        loadAllData(accounts[0]);
      } catch (e) {
        alert('Error conectando wallet');
      }
    } else {
      alert('Por favor usa World App o una wallet compatible');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: 'auto' }}>
      <h1 style={{ textAlign: 'center' }}>MATRIX STAKING</h1>

      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        {account ? (
          <div>
            <p>Conectado: <code style={{ background: '#eee', padding: '2px 5px' }}>{account.slice(0,6)}...{account.slice(-4)}</code></p>
            <button onClick={() => loadAllData(account)} disabled={isLoading} style={{ marginTop: '10px' }}>
              {isLoading ? 'Cargando...' : 'Actualizar Datos'}
            </button>
          </div>
        ) : (
          <button onClick={handleConnect} style={{ padding: '10px 20px', fontSize: '16px' }}>
            Conectar Wallet
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
          <h3>Tu Staking</h3>
          <p>Staked: <strong>{userData.staked}</strong></p>
          <p>Pendiente: <strong>{userData.pending}</strong></p>
          <p>Desbloqueo: <strong>{userData.unlockTime}</strong></p>
        </div>
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
          <h3>Global</h3>
          <p>APR: <strong>{contractData.apr}</strong></p>
          <p>Total Staked: <strong>{contractData.totalStaked}</strong></p>
        </div>
      </div>

      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Acciones</h3>
        <div style={{ marginBottom: '10px' }}>
          <input 
            type="number" 
            placeholder="Monto a stakear" 
            value={stakeAmount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStakeAmount(e.target.value)}
            style={{ width: '100%', padding: '8px', marginBottom: '5px' }}
          />
          <button style={{ width: '100%', padding: '8px' }} onClick={() => alert('Próximamente: Integración con MiniKit')}>Stake</button>
        </div>
        <div>
          <button style={{ width: '100%', padding: '8px' }} onClick={() => alert('Próximamente: Integración con MiniKit')}>Reclamar Recompensas</button>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: '12px', color: '#666' }}>
        <p>Desarrollado para Worldchain</p>
      </div>
    </div>
  );
}
