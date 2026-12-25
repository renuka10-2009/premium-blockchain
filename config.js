// Update these values after deploying CertificateRegistry.sol.
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";
export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 11155111);
export const ABI = [
  "function owner() view returns (address)",
  "function issueCertificate(bytes32 certificateIdHash, bytes32 dataHash)",
  "function revokeCertificate(bytes32 certificateIdHash)",
  "function verifyCertificate(bytes32 certificateIdHash) view returns (bytes32 dataHash,address issuer,uint64 issuedAt,bool revoked,bool exists)",
  "event CertificateIssued(bytes32 indexed certificateIdHash,bytes32 indexed dataHash,address indexed issuer,uint64 issuedAt)",
  "event CertificateRevoked(bytes32 indexed certificateIdHash,address indexed revoker,uint64 revokedAt)"
];