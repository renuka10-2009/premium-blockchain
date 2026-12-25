// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title CertiChain Certificate Registry
/// @notice Stores certificate fingerprints on Ethereum. Personal details stay off-chain.
contract CertificateRegistry {
    address public immutable owner;

    struct Certificate {
        bytes32 dataHash;
        address issuer;
        uint64 issuedAt;
        bool revoked;
        bool exists;
    }

    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(
        bytes32 indexed certificateIdHash,
        bytes32 indexed dataHash,
        address indexed issuer,
        uint64 issuedAt
    );
    event CertificateRevoked(bytes32 indexed certificateIdHash, address indexed revoker, uint64 revokedAt);

    error NotOwner();
    error AlreadyExists();
    error NotFound();
    error AlreadyRevoked();
    error EmptyHash();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() { owner = msg.sender; }

    function issueCertificate(bytes32 certificateIdHash, bytes32 dataHash) external onlyOwner {
        if (certificateIdHash == bytes32(0) || dataHash == bytes32(0)) revert EmptyHash();
        if (certificates[certificateIdHash].exists) revert AlreadyExists();

        certificates[certificateIdHash] = Certificate({
            dataHash: dataHash,
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            revoked: false,
            exists: true
        });

        emit CertificateIssued(certificateIdHash, dataHash, msg.sender, uint64(block.timestamp));
    }

    function revokeCertificate(bytes32 certificateIdHash) external onlyOwner {
        Certificate storage cert = certificates[certificateIdHash];
        if (!cert.exists) revert NotFound();
        if (cert.revoked) revert AlreadyRevoked();
        cert.revoked = true;
        emit CertificateRevoked(certificateIdHash, msg.sender, uint64(block.timestamp));
    }

    function verifyCertificate(bytes32 certificateIdHash)
        external view returns (bytes32 dataHash, address issuer, uint64 issuedAt, bool revoked, bool exists)
    {
        Certificate memory cert = certificates[certificateIdHash];
        return (cert.dataHash, cert.issuer, cert.issuedAt, cert.revoked, cert.exists);
    }
}