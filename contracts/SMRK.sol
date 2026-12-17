// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";

/**
 * @title SMRK
 * @notice Capped, owner-mintable BEP-20/ERC-20 token.
 * @dev No transfer tax, rebasing, blacklist, pause, seizure, or privileged
 *      transfer functions. The cap applies to lifetime issuance; burning does
 *      not restore minting capacity.
 */
contract SMRK is ERC20, ERC20Burnable, Ownable2Step {
    error InvalidInitialSupply();
    error InvalidSupplyCap();
    error InvalidOwner();
    error CapExceeded(uint256 requested, uint256 remaining);

    uint256 public immutable maxSupply;
    uint256 public totalMinted;

    constructor(uint256 initialSupply, uint256 supplyCap, address initialOwner)
        ERC20("SMRK", "SMRK")
        Ownable(initialOwner)
    {
        if (initialOwner == address(0)) revert InvalidOwner();
        if (supplyCap == 0) revert InvalidSupplyCap();
        if (initialSupply > supplyCap) revert InvalidInitialSupply();

        maxSupply = supplyCap;
        if (initialSupply != 0) {
            totalMinted = initialSupply;
            _mint(initialOwner, initialSupply);
        }
    }

    function mint(address to, uint256 amount) external onlyOwner {
        uint256 remaining = maxSupply - totalMinted;
        if (amount > remaining) revert CapExceeded(amount, remaining);
        totalMinted += amount;
        _mint(to, amount);
    }
}
