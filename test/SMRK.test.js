const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SMRK", function () {
  async function deploy(initial = 0n, cap = ethers.parseEther("1200000")) {
    const [owner, recipient, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("SMRK");
    const token = await Factory.deploy(initial, cap, owner.address);
    await token.waitForDeployment();
    return { token, owner, recipient, other, Factory };
  }

  it("sets metadata and mints only the configured initial amount", async function () {
    const initial = ethers.parseEther("100000");
    const cap = ethers.parseEther("1200000");
    const { token, owner } = await deploy(initial, cap);
    expect(await token.name()).to.equal("SMRK");
    expect(await token.symbol()).to.equal("SMRK");
    expect(await token.decimals()).to.equal(18);
    expect(await token.totalSupply()).to.equal(initial);
    expect(await token.balanceOf(owner.address)).to.equal(initial);
    expect(await token.totalMinted()).to.equal(initial);
    expect(await token.maxSupply()).to.equal(cap);
  });

  it("allows owner minting up to the lifetime cap", async function () {
    const cap = ethers.parseEther("1000");
    const { token, recipient } = await deploy(0n, cap);
    await token.mint(recipient.address, cap);
    expect(await token.totalSupply()).to.equal(cap);
    await expect(token.mint(recipient.address, 1n))
      .to.be.revertedWithCustomError(token, "CapExceeded");
  });

  it("does not restore issuance capacity after burning", async function () {
    const cap = ethers.parseEther("100");
    const { token, owner, recipient } = await deploy(0n, cap);
    await token.mint(owner.address, cap);
    await token.burn(ethers.parseEther("40"));
    expect(await token.totalSupply()).to.equal(ethers.parseEther("60"));
    expect(await token.totalMinted()).to.equal(cap);
    await expect(token.mint(recipient.address, 1n))
      .to.be.revertedWithCustomError(token, "CapExceeded");
  });

  it("restricts minting to the owner", async function () {
    const { token, other, recipient } = await deploy();
    await expect(token.connect(other).mint(recipient.address, 1n))
      .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("rejects zero cap and initial supply above cap", async function () {
    const [owner] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("SMRK");
    await expect(Factory.deploy(0n, 0n, owner.address))
      .to.be.revertedWithCustomError(Factory, "InvalidSupplyCap");
    await expect(Factory.deploy(2n, 1n, owner.address))
      .to.be.revertedWithCustomError(Factory, "InvalidInitialSupply");
  });

  it("supports transfers and two-step ownership transfer", async function () {
    const { token, owner, recipient, other } = await deploy(ethers.parseEther("10"));
    await token.transfer(recipient.address, ethers.parseEther("2"));
    expect(await token.balanceOf(recipient.address)).to.equal(ethers.parseEther("2"));
    await token.transferOwnership(other.address);
    expect(await token.owner()).to.equal(owner.address);
    await token.connect(other).acceptOwnership();
    expect(await token.owner()).to.equal(other.address);
  });
});
