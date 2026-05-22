const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying EduChain...\n");

  // ============================================================
  // GET DEPLOYER
  // ============================================================
  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Deployer balance:", ethers.formatEther(balance), "ETH\n");

  // ============================================================
  // DEPLOY CONTRACT
  // ============================================================

  const validatorAddress = deployer.address;

  const EduChain = await ethers.getContractFactory("EduChain");
  const eduChain = await EduChain.deploy(validatorAddress);
  await eduChain.waitForDeployment();

  const contractAddress = await eduChain.getAddress();

  // ============================================================
  // LOG RESULTS
  // ============================================================
  console.log("EduChain deployed successfully!");
  console.log("Contract address:", contractAddress);
  console.log("Validator address:", validatorAddress);
  console.log("\nVerify on Sepolia:");
  console.log(
    `https://sepolia.etherscan.io/address/${contractAddress}`
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });