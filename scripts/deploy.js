const { ethers } = require("hardhat");

function requiredBigInt(name) {
  const value = process.env[name];
  if (!value || !/^\\d+$/.test(value)) {
    throw new Error(name + " must be set to an integer token amount in base units");
  }
  return BigInt(value);
}

async function main() {
  const initialSupply = requiredBigInt("SMRK_INITIAL_SUPPLY");
  const maxSupply = requiredBigInt("SMRK_MAX_SUPPLY");

  // Never silently assign token ownership to the deployer.
  const configuredOwner = process.env.SMRK_INITIAL_OWNER;
  if (!configuredOwner || !ethers.isAddress(configuredOwner)) {
    throw new Error("SMRK_INITIAL_OWNER must be set to the approved public wallet address");
  }
  const owner = ethers.getAddress(configuredOwner);

  const [deployer] = await ethers.getSigners();

  if (owner !== ethers.getAddress("0xBb7d8AA8850645ca1e7ef0F2542fF1F3C510D25c")) {
    throw new Error("SMRK_INITIAL_OWNER does not match the approved SMRK owner address");
  }
  if (initialSupply > maxSupply) {
    throw new Error("Initial supply cannot exceed maximum supply");
  }
  if (owner === ethers.ZeroAddress) {
    throw new Error("Initial owner cannot be the zero address");
  }

  const Factory = await ethers.getContractFactory("SMRK");
  const token = await Factory.deploy(initialSupply, maxSupply, owner);
  await token.waitForDeployment();

  console.log("Network:", (await ethers.provider.getNetwork()).chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("Initial owner:", owner);
  console.log("Contract:", await token.getAddress());
  console.log("Initial supply (base units):", initialSupply.toString());
  console.log("Maximum supply (base units):", maxSupply.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
