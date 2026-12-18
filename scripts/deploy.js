const { ethers } = require("hardhat");

function requiredBigInt(name) {
  const value = process.env[name];
  if (!value || !/^\\d+$/.test(value)) {
    throw new Error(name + " must be set to an integer token amount in base units");
  }
  return BigInt(value);
}

async function main() {
  // This deployment script is intentionally testnet-only.
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== 97n) {
    throw new Error(
      "Refusing to deploy: SMRK test deployment is restricted to BSC Testnet (chain ID 97)."
    );
  }

  const initialSupply = requiredBigInt("SMRK_INITIAL_SUPPLY");
  const maxSupply = requiredBigInt("SMRK_MAX_SUPPLY");

  // Never silently assign token ownership to the deployer.
  const configuredOwner = process.env.SMRK_INITIAL_OWNER;
  if (!configuredOwner || !ethers.isAddress(configuredOwner)) {
    throw new Error("SMRK_INITIAL_OWNER must be set to a valid public wallet address");
  }
  const owner = ethers.getAddress(configuredOwner);

  const [deployer] = await ethers.getSigners();

  if (initialSupply > maxSupply) {
    throw new Error("Initial supply cannot exceed maximum supply");
  }
  if (owner === ethers.ZeroAddress) {
    throw new Error("Initial owner cannot be the zero address");
  }

  const Factory = await ethers.getContractFactory("SMRK");
  const token = await Factory.deploy(initialSupply, maxSupply, owner);
  await token.waitForDeployment();

  console.log("Network:", network.chainId.toString());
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
