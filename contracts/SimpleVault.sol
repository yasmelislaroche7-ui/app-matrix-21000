
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleVault
 * @dev Contrato básico de vault para depositar y retirar ETH en Worldchain
 */
contract SimpleVault {
    // Mapeo de balances por usuario
    mapping(address => uint256) public balances;
    
    // Total depositado en el contrato
    uint256 public totalDeposits;
    
    // Owner del contrato
    address public owner;
    
    // Fee de retiro (en basis points, 100 = 1%)
    uint256 public withdrawalFee = 50; // 0.5%
    
    // Eventos
    event Deposit(address indexed user, uint256 amount);
    event Withdrawal(address indexed user, uint256 amount, uint256 fee);
    event FeeUpdated(uint256 newFee);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Solo el owner puede ejecutar esto");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Depositar ETH en el vault
     */
    function deposit() external payable {
        require(msg.value > 0, "Debe depositar algo");
        
        balances[msg.sender] += msg.value;
        totalDeposits += msg.value;
        
        emit Deposit(msg.sender, msg.value);
    }
    
    /**
     * @dev Retirar ETH del vault
     * @param amount Cantidad a retirar
     */
    function withdraw(uint256 amount) external {
        require(amount > 0, "Cantidad debe ser mayor a 0");
        require(balances[msg.sender] >= amount, "Balance insuficiente");
        
        // Calcular fee
        uint256 fee = (amount * withdrawalFee) / 10000;
        uint256 amountAfterFee = amount - fee;
        
        // Actualizar balance
        balances[msg.sender] -= amount;
        totalDeposits -= amount;
        
        // Transferir
        (bool success, ) = msg.sender.call{value: amountAfterFee}("");
        require(success, "Transferencia fallida");
        
        emit Withdrawal(msg.sender, amountAfterFee, fee);
    }
    
    /**
     * @dev Obtener balance de un usuario
     */
    function getBalance(address user) external view returns (uint256) {
        return balances[user];
    }
    
    /**
     * @dev Actualizar fee de retiro (solo owner)
     */
    function setWithdrawalFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee no puede ser mayor a 10%");
        withdrawalFee = newFee;
        emit FeeUpdated(newFee);
    }
    
    /**
     * @dev Retirar fees acumulados (solo owner)
     */
    function withdrawFees() external onlyOwner {
        uint256 contractBalance = address(this).balance;
        uint256 feesCollected = contractBalance - totalDeposits;
        
        require(feesCollected > 0, "No hay fees para retirar");
        
        (bool success, ) = owner.call{value: feesCollected}("");
        require(success, "Transferencia fallida");
    }
    
    /**
     * @dev Transferir ownership (solo owner)
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Direccion invalida");
        owner = newOwner;
    }
    
    // Recibir ETH directamente
    receive() external payable {
        balances[msg.sender] += msg.value;
        totalDeposits += msg.value;
        emit Deposit(msg.sender, msg.value);
    }
}
