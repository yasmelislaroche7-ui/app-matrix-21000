// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BotSignerFactory
 * @dev Factory for creating and managing bot signer accounts
 */
contract BotSignerFactory is Ownable {
    struct BotSigner {
        address signerAddress;
        string botName;
        uint256 createdAt;
        bool isActive;
    }

    BotSigner[] public botSigners;
    mapping(address => bool) public isRegisteredSigner;

    event BotSignerCreated(address indexed signer, string name, uint256 timestamp);
    event BotSignerDeactivated(address indexed signer);

    constructor(address initialOwner) Ownable(initialOwner) {}

    /**
     * @dev Register a new bot signer
     * @param signerAddress Address of the bot signer
     * @param botName Name of the bot (Neo, Trinity, Morpheo, Centinela)
     */
    function registerBotSigner(address signerAddress, string memory botName) 
        external 
        onlyOwner 
    {
        require(!isRegisteredSigner[signerAddress], "Signer already registered");
        require(signerAddress != address(0), "Invalid address");

        botSigners.push(BotSigner({
            signerAddress: signerAddress,
            botName: botName,
            createdAt: block.timestamp,
            isActive: true
        }));

        isRegisteredSigner[signerAddress] = true;
        emit BotSignerCreated(signerAddress, botName, block.timestamp);
    }

    /**
     * @dev Deactivate a bot signer
     * @param signerAddress Address of the bot signer to deactivate
     */
    function deactivateBotSigner(address signerAddress) 
        external 
        onlyOwner 
    {
        require(isRegisteredSigner[signerAddress], "Signer not found");

        for (uint256 i = 0; i < botSigners.length; i++) {
            if (botSigners[i].signerAddress == signerAddress) {
                botSigners[i].isActive = false;
                break;
            }
        }

        emit BotSignerDeactivated(signerAddress);
    }

    /**
     * @dev Get all registered bot signers
     * @return Array of all bot signers
     */
    function getAllBotSigners() external view returns (BotSigner[] memory) {
        return botSigners;
    }

    /**
     * @dev Get number of registered signers
     * @return Number of bot signers
     */
    function getSignerCount() external view returns (uint256) {
        return botSigners.length;
    }
}
