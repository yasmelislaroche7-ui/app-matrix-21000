'use client';
import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { MiniKit } from '@worldcoin/minikit-js';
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
  const [isMounted, setIsMounted] = useState(false);
  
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
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      try {
        MiniKit.install();
      } catch (e) {
        console.error('Error installing MiniKit:', e);
      }
    }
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
    try {
      if (!MiniKit.isInstalled()) {
        if (typeof window !== 'undefined' && (window as any).ethereum) {
          const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
          setAccount(accounts[0]);
          loadAllData(accounts[0]);
          return;
        }
        alert('MiniKit no está instalado. Asegúrate de estar en World App.');
        return;
      }
      
      const res = await MiniKit.commands.walletAuth({
        nonce: crypto.randomUUID(),
        requestId: '0',
        expirationTime: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000),
        notBefore: new Date(),
        statement: 'Conectar a MATRIX Staking',
      });
      
      if (res && (res as any).address) {
        const address = (res as any).address;
        setAccount(address);
        loadAllData(address);
      }
    } catch (e) {
      console.error('Auth error:', e);
    }
  };

  const handleStake = async () => {
    if (!account || !stakeAmount || isNaN(Number(stakeAmount))) return;
    setIsLoading(true);
    try {
      const amountWei = ethers.parseUnits(stakeAmount, 18).toString();
      
      const result = await MiniKit.commands.sendTransaction({
        transaction: [
          {
            address: STAKING_CONTRACT_ADDRESS,
            abi: MATRIX_STAKING_ABI,
            functionName: 'stake',
            args: [amountWei],
          },
        ],
      });

      if (result && (result as any).status === 'success') {
        alert('Staking completado con éxito');
        loadAllData(account);
      }
    } catch (error) {
      console.error('Stake error:', error);
      alert('Error al realizar el staking');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!account) return;
    setIsLoading(true);
    try {
      const result = await MiniKit.commands.sendTransaction({
        transaction: [
          {
            address: STAKING_CONTRACT_ADDRESS,
            abi: MATRIX_STAKING_ABI,
            functionName: 'claim',
            args: [],
          },
        ],
      });

      if (result && (result as any).status === 'success') {
        alert('Recompensas reclamadas con éxito');
        loadAllData(account);
      }
    } catch (error) {
      console.error('Claim error:', error);
      alert('Error al reclamar recompensas');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) return null;

  return (
    <main style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: 'auto', minHeight: '100vh', background: '#fff', display: 'block' }}>
      <h1 style={{ textAlign: 'center', color: '#000' }}>MATRIX STAKING</h1>

      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        {account ? (
          <div>
            <p style={{ color: '#000' }}>Conectado: <code style={{ background: '#eee', padding: '2px 5px' }}>{account.slice(0,6)}...{account.slice(-4)}</code></p>
            <button onClick={() => loadAllData(account)} disabled={isLoading} style={{ marginTop: '10px', padding: '10px', cursor: 'pointer' }}>
              {isLoading ? 'Cargando...' : 'Actualizar Datos'}
            </button>
          </div>
        ) : (
          <button onClick={handleConnect} style={{ padding: '15px 30px', fontSize: '18px', cursor: 'pointer', background: '#000', color: '#fff', border: 'none', borderRadius: '8px' }}>
            Conectar con World ID
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', background: '#f9f9f9', color: '#000' }}>
          <h3 style={{ marginTop: 0 }}>Tu Staking</h3>
          <p>Staked: <strong>{userData.staked}</strong></p>
          <p>Pendiente: <strong>{userData.pending}</strong></p>
          <p>Desbloqueo: <strong>{userData.unlockTime}</strong></p>
        </div>
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', background: '#f9f9f9', color: '#000' }}>
          <h3 style={{ marginTop: 0 }}>Global</h3>
          <p>APR: <strong>{contractData.apr}</strong></p>
          <p>Total Staked: <strong>{contractData.totalStaked}</strong></p>
        </div>
      </div>

      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', marginBottom: '20px', background: '#fff', color: '#000' }}>
        <h3 style={{ marginTop: 0 }}>Acciones</h3>
        <div style={{ marginBottom: '10px' }}>
          <input 
            type="number" 
            placeholder="Monto a stakear" 
            value={stakeAmount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStakeAmount(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '10px', boxSizing: 'border-box', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          <button 
            style={{ width: '100%', padding: '12px', cursor: 'pointer', background: '#000', color: '#fff', border: 'none', borderRadius: '4px' }} 
            onClick={handleStake} 
            disabled={isLoading || !stakeAmount}
          >
            {isLoading ? 'Procesando...' : 'Stake'}
          </button>
        </div>
        <button 
          style={{ width: '100%', padding: '12px', cursor: 'pointer', background: '#eee', color: '#000', border: '1px solid #ccc', borderRadius: '4px' }} 
          onClick={handleClaim} 
          disabled={isLoading || !account}
        >
          {isLoading ? 'Procesando...' : 'Reclamar Recompensas'}
        </button>
      </div>

      <div style={{ textAlign: 'center', fontSize: '12px', color: '#666', marginTop: '40px' }}>
        <p>Desarrollado para Worldchain</p>
      </div>
    </main>
  );
}
