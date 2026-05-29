import { ethers } from 'ethers';
import { config } from '../config.js';

export async function getNativeBalance(address: string) {
  if (!ethers.isAddress(address)) throw new Error('Invalid wallet address');
  const provider = new ethers.JsonRpcProvider(config.RPC_URL);
  const balance = await provider.getBalance(address);
  return { address, balanceEth: ethers.formatEther(balance) };
}
