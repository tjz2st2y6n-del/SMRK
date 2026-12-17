# SMRK tokenomics — parameters awaiting approval

SMRK is designed as a hybrid utility/governance-style token implementation. The contract itself does not grant equity, deposits, trust-beneficiary status, a claim on assets, redemption rights, or a promise of profit. Any actual utility, governance scope, distribution plan, and legal rights must be documented separately and reviewed before public offering or launch.

## Supply parameters

No final supply schedule has been approved in this repository yet. The legacy portal configuration references 1,200,000 tokens; that value is not assumed to be either the initial mint or the maximum supply until the project owner confirms it.

Deployment requires explicit values for:
- Initial supply (18-decimal base units)
- Maximum lifetime issuance (18-decimal base units)
- Initial owner address

The contract enforces a lifetime issuance cap. Burns reduce circulating supply but do not replenish the remaining issuance allowance. The owner may mint only within the remaining lifetime cap.

## Before launch

Publish a written allocation and vesting schedule, treasury controls, governance rules, utility descriptions, disclosures, and a legal review. Prefer a hardware-backed multisig as the initial owner. Test on BSC testnet and obtain an independent smart-contract review before mainnet deployment.
