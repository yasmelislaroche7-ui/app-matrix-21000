
import React, { useState } from 'react';

function App() {
  const [token0Amount, setToken0Amount] = useState('');
  const [token1Amount, setToken1Amount] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleAddLiquidity = () => {
    alert(`Añadiendo liquidez:\nToken 0: ${token0Amount}\nToken 1: ${token1Amount}\nRango: ${minPrice} - ${maxPrice}`);
  };

  return (
    <div className="container">
      <h1>🌊 Liquidity Pool V3</h1>
      
      <div className="pool-card">
        <h2>Pool: ETH/USDC</h2>
        <p style={{ marginBottom: '20px', color: '#9ca3af' }}>
          Fee: 0.3% | TVL: $28.1M | APY: 68.2%
        </p>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#d1d5db' }}>
            Cantidad ETH
          </label>
          <input
            type="number"
            className="input"
            placeholder="0.00"
            value={token0Amount}
            onChange={(e) => setToken0Amount(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#d1d5db' }}>
            Cantidad USDC
          </label>
          <input
            type="number"
            className="input"
            placeholder="0.00"
            value={token1Amount}
            onChange={(e) => setToken1Amount(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: '#d1d5db' }}>
              Precio Mínimo
            </label>
            <input
              type="number"
              className="input"
              placeholder="0.00"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: '#d1d5db' }}>
              Precio Máximo
            </label>
            <input
              type="number"
              className="input"
              placeholder="0.00"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        <button className="button" onClick={handleAddLiquidity}>
          Añadir Liquidez
        </button>
      </div>

      <div className="pool-card">
        <h2>Tus Posiciones</h2>
        <p style={{ color: '#9ca3af' }}>No tienes posiciones activas</p>
      </div>
    </div>
  );
}

export default App;
