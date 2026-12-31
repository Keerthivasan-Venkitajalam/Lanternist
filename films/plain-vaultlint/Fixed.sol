// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC4626} from "@openzeppelin/contracts/token/ERC20/extensions/ERC4626.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC4626} from "@openzeppelin/contracts/interfaces/IERC4626.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

// Test fixtures: the mistakes behind real vault losses, cut down to their shape,
// each with the version that does not lose money. Do not deploy.

contract RwaVaultFlawed is ERC4626 {
    using SafeERC20 for IERC20;

    mapping(address => uint256) internal _principal;

    constructor(IERC20 asset_) ERC20("RWA Vault", "rVLT") ERC4626(asset_) {}

    // 4626-AUTH: nobody asks who is calling.
    function withdraw(uint256 assets, address receiver, address owner) public override returns (uint256 shares) {
        shares = previewWithdraw(assets);
        if (msg.sender != owner) _spendAllowance(owner, msg.sender, shares);
        _pay(owner, receiver, assets, shares);
    }

    // 4626-AUTH: the same mistake; checking tx.origin or the receiver would not help either.
    function redeem(uint256 shares, address receiver, address owner) public override returns (uint256 assets) {
        require(receiver != address(0), "receiver");
        assets = previewRedeem(shares);
        if (msg.sender != owner) _spendAllowance(owner, msg.sender, shares);
        _burn(owner, shares);
        IERC20(asset()).safeTransfer(receiver, assets);
    }

    function _pay(address owner, address receiver, uint256 assets, uint256 shares) internal {
        _principal[owner] -= assets;
        _burn(owner, shares);
        IERC20(asset()).safeTransfer(receiver, assets);
    }

    function _decimalsOffset() internal pure override returns (uint8) {
        return 6;
    }
}

