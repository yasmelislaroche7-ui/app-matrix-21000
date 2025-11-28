// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/TradingBotProtocol.sol";

contract DeployScript is Script {
    function run() external {
        address usdc = 0x833589FCd6edb6E08F4c7C32d4f71B1566469C18;
        address wld = 0x2cFc85d8E48F8EAB294be644d9E25C3030863003;
        address owner = 0x7A910dcea4f82D998ccE147dB4c1d63EAaCDB801;

        vm.startBroadcast();
        
        TradingBotProtocol protocol = new TradingBotProtocol(usdc, wld, owner);
        
        vm.stopBroadcast();
        
        console.log("Deployed TradingBotProtocol to:", address(protocol));
    }
}
