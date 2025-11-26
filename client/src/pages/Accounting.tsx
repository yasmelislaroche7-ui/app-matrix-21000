import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';

const Accounting: React.FC = () => {
  const [filterType, setFilterType] = useState<'all' | 'deposits' | 'withdrawals' | 'claims'>('all');

  // Mock data - En producción vendría del backend
  const allTransactions = [
    { id: 1, user: '0x1234...5678', type: 'deposit', amount: 10.5, botName: 'Neo', date: '2024-11-25 14:32', status: 'completed' },
    { id: 2, user: '0xabcd...ef00', type: 'withdrawal', amount: 5.25, botName: 'Trinity', date: '2024-11-25 13:15', status: 'completed' },
    { id: 3, user: '0x9999...1111', type: 'claim', amount: 2.45, botName: 'Neo', date: '2024-11-25 12:00', status: 'completed' },
    { id: 4, user: '0x1234...5678', type: 'deposit', amount: 25.0, botName: 'Morpheo', date: '2024-11-24 10:20', status: 'completed' },
    { id: 5, user: '0xabcd...ef00', type: 'claim', amount: 1.82, botName: 'Trinity', date: '2024-11-24 09:45', status: 'completed' },
    { id: 6, user: '0xzzzz...2222', type: 'deposit', amount: 15.75, botName: 'Centinela', date: '2024-11-24 08:30', status: 'completed' },
    { id: 7, user: '0x5555...6666', type: 'withdrawal', amount: 8.0, botName: 'Neo', date: '2024-11-23 16:00', status: 'completed' },
    { id: 8, user: '0x9999...1111', type: 'deposit', amount: 20.0, botName: 'Trinity', date: '2024-11-23 15:30', status: 'completed' },
  ];

  const subscribers = [
    { wallet: '0x1234...5678', subscriptionDate: '2024-11-20', plan: 'Neo Volatil', wldPaid: 1.0 },
    { wallet: '0xabcd...ef00', subscriptionDate: '2024-11-22', plan: 'Neo Volatil', wldPaid: 1.0 },
    { wallet: '0xzzzz...2222', subscriptionDate: '2024-11-18', plan: 'Neo Volatil', wldPaid: 1.0 },
  ];

  // Filtrar transacciones
  const filteredTransactions = filterType === 'all' 
    ? allTransactions 
    : allTransactions.filter(t => t.type === filterType);

  // Cálculos
  const totalDeposits = allTransactions.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawals = allTransactions.filter(t => t.type === 'withdrawal').reduce((sum, t) => sum + t.amount, 0);
  const totalClaims = allTransactions.filter(t => t.type === 'claim').reduce((sum, t) => sum + t.amount, 0);
  const totalSubscribers = subscribers.length;
  const totalWldCollected = subscribers.reduce((sum, s) => sum + s.wldPaid, 0);
  const uniqueUsers = new Set(allTransactions.map(t => t.user)).size;

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'deposit': return 'bg-green-500/20 text-green-400 border-green-500/40';
      case 'withdrawal': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'claim': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40';
    }
  };

  const getTypeLabel = (type: string) => {
    switch(type) {
      case 'deposit': return '📥 DEPÓSITO';
      case 'withdrawal': return '📤 RETIRO';
      case 'claim': return '🎁 RECLAMACIÓN';
      default: return type;
    }
  };

  return (
    <div className="space-y-6 relative z-10">
      {/* Exit Button */}
      <Link href="/bots">
        <Button className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs font-bold h-8 rounded px-3" data-testid="button-exit">
          ✕ SALIR
        </Button>
      </Link>

      {/* Header */}
      <div className="border-b border-cyan-500/40 pb-4">
        <h1 className="text-xs font-bold tracking-widest text-cyan-500">{'>'}  TRANSPARENCIA CONTABLE | AUDITORIA FINANCIERA</h1>
        <p className="text-xs text-cyan-700 mt-2">{'>'}  Vista completa de todas las transacciones, suscriptores y WLD recolectado</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Total Depositos */}
        <Card className="bg-green-500/10 border border-green-500/40 rounded-sm p-3 backdrop-blur-md">
          <p className="text-xs text-green-700 font-bold">💰 DEPÓSITOS</p>
          <p className="text-sm font-bold text-green-400 mt-1">{totalDeposits.toFixed(2)} ETH</p>
          <p className="text-xs text-green-600 mt-1">{allTransactions.filter(t => t.type === 'deposit').length} txns</p>
        </Card>

        {/* Total Retiros */}
        <Card className="bg-red-500/10 border border-red-500/40 rounded-sm p-3 backdrop-blur-md">
          <p className="text-xs text-red-700 font-bold">🚫 RETIROS</p>
          <p className="text-sm font-bold text-red-400 mt-1">{totalWithdrawals.toFixed(2)} ETH</p>
          <p className="text-xs text-red-600 mt-1">{allTransactions.filter(t => t.type === 'withdrawal').length} txns</p>
        </Card>

        {/* Total Reclamos */}
        <Card className="bg-yellow-500/10 border border-yellow-500/40 rounded-sm p-3 backdrop-blur-md">
          <p className="text-xs text-yellow-700 font-bold">🎁 RECLAMOS</p>
          <p className="text-sm font-bold text-yellow-400 mt-1">{totalClaims.toFixed(2)} ETH</p>
          <p className="text-xs text-yellow-600 mt-1">{allTransactions.filter(t => t.type === 'claim').length} txns</p>
        </Card>

        {/* Usuarios Únicos */}
        <Card className="bg-blue-500/10 border border-blue-500/40 rounded-sm p-3 backdrop-blur-md">
          <p className="text-xs text-blue-700 font-bold">👥 USUARIOS</p>
          <p className="text-sm font-bold text-blue-400 mt-1">{uniqueUsers}</p>
          <p className="text-xs text-blue-600 mt-1">usuarios activos</p>
        </Card>

        {/* Suscriptores + WLD */}
        <Card className="bg-purple-500/10 border border-purple-500/40 rounded-sm p-3 backdrop-blur-md">
          <p className="text-xs text-purple-700 font-bold">💎 PREMIUM</p>
          <p className="text-sm font-bold text-purple-400 mt-1">{totalSubscribers}</p>
          <p className="text-xs text-purple-600 mt-1">{totalWldCollected.toFixed(1)} WLD</p>
        </Card>
      </div>

      {/* Subscribers Section */}
      <Card className="bg-gradient-to-b from-purple-500/10 to-purple-500/5 border border-purple-500/40 rounded-sm p-4 backdrop-blur-md space-y-4">
        <h2 className="text-xs font-bold text-purple-400">{'>'}  SUSCRIPTORES PREMIUM | {totalSubscribers} USUARIOS</h2>
        <p className="text-xs text-purple-600">💎 Total WLD Recolectado: <span className="text-purple-400 font-bold">{totalWldCollected.toFixed(2)} WLD</span></p>
        
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {subscribers.map((sub, idx) => (
            <div key={idx} className="bg-black/30 rounded p-2 flex items-center justify-between text-xs border border-purple-500/20">
              <div className="flex items-center gap-2">
                <span className="text-purple-400 font-bold">{sub.wallet}</span>
                <span className="text-purple-600">• {sub.plan}</span>
              </div>
              <div className="text-right">
                <p className="text-purple-400 font-bold">{sub.wldPaid} WLD</p>
                <p className="text-purple-600 text-xs">{sub.subscriptionDate}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Transactions Section */}
      <Card className="bg-gradient-to-b from-cyan-500/10 to-cyan-500/5 border border-cyan-500/40 rounded-sm p-4 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-cyan-400">{'>'}  REGISTRO DE TRANSACCIONES | {allTransactions.length} MOVIMIENTOS</h2>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setFilterType('all')}
            variant={filterType === 'all' ? 'default' : 'outline'}
            className={`text-xs h-8 rounded px-3 ${filterType === 'all' ? 'bg-cyan-600/80 text-black' : 'bg-black/30 text-cyan-400 border-cyan-500/40'}`}
            data-testid="filter-all"
          >
            📊 TODAS ({allTransactions.length})
          </Button>
          <Button
            onClick={() => setFilterType('deposits')}
            variant={filterType === 'deposits' ? 'default' : 'outline'}
            className={`text-xs h-8 rounded px-3 ${filterType === 'deposits' ? 'bg-green-600/80 text-black' : 'bg-black/30 text-green-400 border-green-500/40'}`}
            data-testid="filter-deposits"
          >
            📥 DEPÓSITOS ({allTransactions.filter(t => t.type === 'deposit').length})
          </Button>
          <Button
            onClick={() => setFilterType('withdrawals')}
            variant={filterType === 'withdrawals' ? 'default' : 'outline'}
            className={`text-xs h-8 rounded px-3 ${filterType === 'withdrawals' ? 'bg-red-600/80 text-black' : 'bg-black/30 text-red-400 border-red-500/40'}`}
            data-testid="filter-withdrawals"
          >
            📤 RETIROS ({allTransactions.filter(t => t.type === 'withdrawal').length})
          </Button>
          <Button
            onClick={() => setFilterType('claims')}
            variant={filterType === 'claims' ? 'default' : 'outline'}
            className={`text-xs h-8 rounded px-3 ${filterType === 'claims' ? 'bg-yellow-600/80 text-black' : 'bg-black/30 text-yellow-400 border-yellow-500/40'}`}
            data-testid="filter-claims"
          >
            🎁 RECLAMOS ({allTransactions.filter(t => t.type === 'claim').length})
          </Button>
        </div>

        {/* Transactions List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredTransactions.map((txn) => (
            <div key={txn.id} className={`bg-black/40 rounded-sm p-3 border ${getTypeColor(txn.type)} border flex items-center justify-between`}>
              <div className="flex items-center gap-3 flex-1">
                <div className="text-lg">{txn.type === 'deposit' ? '📥' : txn.type === 'withdrawal' ? '📤' : '🎁'}</div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-300">{txn.user}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                    <span>{getTypeLabel(txn.type)}</span>
                    <span>•</span>
                    <span>{txn.botName}</span>
                    <span>•</span>
                    <span>{txn.date}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${
                  txn.type === 'deposit' ? 'text-green-400' :
                  txn.type === 'withdrawal' ? 'text-red-400' :
                  'text-yellow-400'
                }`}>
                  {txn.type === 'withdrawal' ? '-' : '+'}{txn.amount.toFixed(3)} ETH
                </p>
                <Badge className={`${getTypeColor(txn.type)} border text-xs mt-1`}>
                  ✓ {txn.status.toUpperCase()}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Accounting;
