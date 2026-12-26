# SMRK — MegaFuel EOA Gas Sponsorship (BSC Testnet)

Status: implementation plan / not yet enabled. This document does not authorize mainnet use, deployment, or funding.

## Decision

Use NodeReal MegaFuel's **EOA / BEP-414** transaction sponsorship path first. Do not use the ERC-4337 paymaster path for the existing SMRK EOA wallet flow. ERC-4337 requires a smart-contract account and UserOperation; the EOA path keeps users on ordinary externally owned accounts.

Target network: BNB Smart Chain Testnet, chain ID 97.
EOA paymaster endpoint: https://bsc-megafuel-testnet.nodereal.io/
Mainnet endpoint is intentionally excluded from this test plan.

## EOA transaction flow

1. Construct the intended transaction with the user's connected EOA: sender, recipient, value, calldata, gas limit.
2. Query the MegaFuel endpoint using JSON-RPC method `pm_isSponsorable` with the transaction object. The current NodeReal JavaScript SDK uses this exact method name. Some prose in the wallet guide calls it `pm_sponsorable`; prefer the SDK/API method name and confirm against the live API before release.
3. If `Sponsorable` is false or the request errors, use the ordinary BSC Testnet RPC flow and require the user to have gas.
4. If eligible, set gas price to zero and obtain the transaction nonce from the MegaFuel endpoint (not a different RPC endpoint), as NodeReal's wallet guide specifically recommends.
5. Ask the user-controlled wallet to sign the zero-gas-price transaction. The application must never request, store, or transmit the user's private key or seed phrase.
6. Submit the signed raw transaction to the MegaFuel endpoint using `eth_sendRawTransaction`. Set a descriptive `User-Agent`, e.g. `SMRK-Portal/0.1.0`.
7. Track the transaction through normal transaction monitoring and, where useful, MegaFuel's `eth_getGaslessTransactionByHash` and sponsor/bundle status methods.
8. Show the sponsor name returned by the eligibility response and make the sponsorship status clear to the user.

Relevant response fields documented by NodeReal's SDK: `Sponsorable`, `SponsorName`, `SponsorIcon`, `SponsorWebsite`.

## Sponsor policy

A separate sponsor policy is required; a public endpoint alone does not make transactions gasless.

- Create a dedicated **BSC Testnet** policy.
- Use a finite activation window and conservative total/per-account spend and transaction-count limits.
- Restrict eligible senders and/or destinations. For SMRK token transfers, evaluate whitelisting the deployed SMRK token contract and the ERC-20 `transfer(address,uint256)` method selector `0xa9059cbb`, plus an approved sender/recipient rule. Confirm exact policy matching behavior in the dashboard/API before funding.
- For a one-wallet proof of concept, a private policy (type `1`) may be appropriate if the EOA API supports it for the selected account; it is owner-only and requests use the open-platform endpoint with `X-MegaFuel-Policy-Uuid`. For actual SMRK holder sponsorship, use a public policy (type `0`) with restrictive sender and/or destination whitelists. Do not confuse this EOA private-policy header flow with ERC-4337: the ERC-4337 product currently documents public policies only.
- Keep the NodeReal API key exclusively in a server-side secret store or trusted operator environment. Never put it in browser code, Git, mobile app bundles, screenshots, support tickets, or chat.
- Keep the policy UUID and sponsor management operations server-side where practical. The public EOA transaction-submission endpoint is separate from the sponsor-management API.

NodeReal's current Sponsor Guidelines say self-service policy creation is available to registered MegaNode users and policies start with zero balance. The current `pm_createPolicy` API also documents self-service creation using a MegaNode API key, `chainID: 97`, policy `type`, a start/end window, `minSupportedAmount`, and optional per-address/day gas and transaction caps. It explicitly initializes `maxGasCost` to zero, so the policy must be funded afterwards. An older Policy Management page still describes an approval-based beta flow; verify what the account dashboard actually permits before planning around either route. The published dashboard instructions say up to 20 policies/account, while the API reference says a default of 5 (platform-configurable); check the actual account limit rather than relying on either number.

## Testnet funding warning

Current Sponsor Guidelines list this BSC Testnet MegaFuel receiver:
`0x96823AF694AC01Bdb22CA226BDaA64fDF00138Ab`

They state that deposits from the configured Funding Address are auto-credited; deposits from other addresses require manual credit support and a policy UUID / transaction hash. MegaFuel's terms state sponsorship funds are non-refundable and sponsors bear the risk of incorrect transfers.

**Do not send any funds until the policy exists, the dashboard confirms the correct testnet chain and receiver, and the funding workflow is independently verified.** Testnet funding is separate from the BNB required to deploy the SMRK contract. Do not assume contract creation will qualify for sponsorship.

## Security and operational controls

- Testnet only; reject chain IDs other than 97 in the test integration.
- Never silently fall back to an unsponsored transaction. If sponsorship is declined, clearly ask the user to approve a normal gas-paid transaction.
- Do not retry arbitrary submission errors. NodeReal's wallet guide only recommends retrying nonce-related errors; other errors should fall back or be surfaced.
- Handle sponsor-balance depletion between eligibility check and submission.
- Prevent nonce races by fetching the nonce from MegaFuel and serializing submissions per EOA.
- Validate recipient, calldata, value, gas limit, chain ID, and user intent before requesting a signature.
- Do not advertise a transaction as gasless until the paymaster accepts it; do not report final success until the chain confirms it.
- Log transaction hash, sponsor identity, eligibility result, and status without logging secrets or private keys.
- Mainnet must require a separate design review, separate policy, explicit approval, and separate configuration.

## Current project boundary

The SMRK repository currently contains the token contract and Hardhat deployment/test tooling; it does not yet contain a connected wallet UI or a production dApp transaction layer. This document records the intended integration contract. It does not claim that gas sponsorship is already integrated or active.

## Official references

- BNB Chain EOA Paymaster overview: https://docs.bnbchain.org/bnb-smart-chain/developers/paymaster/overview/
- NodeReal MegaFuel overview: https://docs.nodereal.io/docs/megafuel-overview
- NodeReal wallet integration: https://docs.nodereal.io/docs/wallet-integration-copy
- NodeReal Sponsor Guidelines: https://docs.nodereal.io/docs/megafuel-sponsor-guidelines
- NodeReal policy creation API: https://nodereal.readme.io/reference/pm-createpolicy
- NodeReal private policy: https://docs.nodereal.io/docs/private-policy
- NodeReal EOA API reference: https://nodereal.readme.io/reference/pm-issponsorable
- NodeReal JavaScript SDK: https://github.com/node-real/megafuel-js-sdk
- NodeReal client examples: https://github.com/node-real/megafuel-client-example
- BEP-414: https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP-414.md
