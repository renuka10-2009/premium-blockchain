import { ethers } from "hardhat";
import fs from "node:fs";

async function main() {
  const Registry = await ethers.getContractFactory("CertificateRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  console.log(`CertificateRegistry deployed to: ${address}`);
  console.log(`Owner: ${await registry.owner()}`);

  fs.mkdirSync("deployments", { recursive: true });
  const network = await ethers.provider.getNetwork();
  fs.writeFileSync(`deployments/${network.chainId}.json`, JSON.stringify({
    address, chainId: Number(network.chainId), deployedAt: new Date().toISOString()
  }, null, 2));
}
main().catch((error) => { console.error(error); process.exitCode = 1; });