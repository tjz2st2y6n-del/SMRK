# SMRK tokenomics — approved supply parameters

SMRK is designed as a hybrid utility/governance-style token implementation. The contract itself does not grant equity, deposits, trust-beneficiary status, a claim on assets, redemption rights, or a promise of profit. Any actual utility, governance scope, distribution plan, and legal rights must be documented separately and reviewed before public offering or launch.

## Approved supply parameters

The project owner has approved the following proposed deployment parameters:

- Maximum lifetime issuance: **1,200,000 SMRK**
- Initial mint at deployment: **120,000 SMRK** (10% of the maximum)
- Initially unissued capacity: **1,080,000 SMRK** (90% of the maximum)
- Token decimals: **18**
- Initial mint recipient: the configured initial owner address

The contract constructor and deployment script accept token amounts in 18-decimal base units. For these human-readable amounts, use:
- Initial supply: `120000000000000000000000`
- Maximum supply: `1200000000000000000000000`

The contract enforces a lifetime issuance cap. Burns reduce circulating supply but do not replenish the remaining issuance allowance. The owner may mint only within the remaining lifetime cap. The initial owner address must be deliberately selected; use a hardware-backed multisig rather than a personal hot wallet for production control.

## Allocation and launch controls

The initial 120,000 SMRK mint goes entirely to the configured initial owner at deployment. This is not an allocation or distribution schedule for end users. Before any public distribution or additional minting, publish a written allocation and vesting schedule, treasury controls, governance rules, utility descriptions, disclosures, and a legal review.

Test on BSC testnet and obtain an independent smart-contract review before mainnet deployment. No deployment is authorized by this parameter approval alone.
