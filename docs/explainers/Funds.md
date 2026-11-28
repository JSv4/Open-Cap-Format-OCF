# Fund Structures and Fund Cap Tables

_OCF fund packages model private equity and venture capital fund programs: the vehicles in the
structure, the interests they issue, the economic terms of those interests, and the event history
(closings, capital calls, distributions, transfers, defaults) from which a fund's cap table is
derived._

A company cap table answers "who owns how many shares?". A fund cap table answers a different set of
questions for every investor in every vehicle:

-   What is the investor's **commitment**, and how much of it is **unfunded**?
-   How much has it **contributed**, and for what (investments, fees, expenses, equalization)?
-   What has it been **distributed**, how much of that is **recallable**, and how was each
    distribution split between the investor and the general partner's **carried interest**?
-   What is its **capital account**?
-   Which **side letter** terms apply to it, and what did it represent about itself (ERISA,
    tax-exempt, qualified purchaser) when it subscribed?

The fund extension answers these with the same design patterns as the rest of OCF, and reuses OCF
objects and types wherever one already exists.

## Design principles

1. **Built from OCF building blocks.** Every fund object composes the OCF `Object` primitive, every
   fund transaction composes `Transaction`, and interest-level transactions compose
   `SecurityTransaction` with a `security_id`, exactly like stock and warrant transactions.
   Issuances, transfers and cancellations reuse the existing `Issuance`, `Transfer` and
   `Cancellation` primitives. Amounts are `Monetary`, rates are `Percentage`, and dates are `Date`.
2. **Event-driven.** Nothing in a fund package is a stored balance. Commitments, contributions,
   unfunded commitments, distributions and capital accounts are all derived by replaying
   transactions, so a package can be rolled to any as-of date.
3. **One package per fund program.** Fund structures are inherently multi-entity (main, parallel and
   feeder funds, AIVs, blockers, general partners, carry vehicles), so a fund package holds every
   vehicle and the directional relationships between them.
4. **Economics are data, not prose.** Management fee schedules and distribution waterfalls are
   structured so that the split of any distribution can be recomputed from the package alone. Where
   a term cannot be structured, a `CUSTOM` tier carries the LPA language.
5. **Jurisdiction-neutral.** Legal forms, tax classifications and investor statuses are broad
   enumerations with free-text detail (e.g. `legal_form_text: "Luxembourg SCSp"`), and every amount
   carries its own currency.

## OCF building blocks used

| Fund concept                                        | OCF representation                                                         | New or reused |
| --------------------------------------------------- | -------------------------------------------------------------------------- | ------------- |
| Fund vehicle (main, parallel, feeder, AIV, GP, ...) | `FundEntity`                                                               | New           |
| Investors, sponsor personnel, structure vehicles    | `Stakeholder`                                                              | Reused        |
| Class of interests (LP, GP, special LP, carry)      | `FundInterestClass` (analog of `StockClass`)                               | New           |
| Closing                                             | `Financing` listing the closing's `FundInterestIssuance` ids               | Reused        |
| Admission of an investor / commitment               | `TX_FUND_INTEREST_ISSUANCE` (composes `Issuance`)                          | New           |
| Securities law exemption for the offering           | `SecurityExemption` on the issuance                                        | Reused        |
| Investment Company Act / AIFMD status of a vehicle  | `SecurityExemption` on the entity (`regulatory_exemptions`)                | Reused        |
| Distribution waterfall and tiers                    | `FundDistributionWaterfall` with typed tiers (pattern of conversion mechs) | New           |
| Preferred return accrual                            | `CompoundingType`, `AccrualPeriodType`, `DayCountType`                     | Reused        |
| Carry points vesting                                | `VestingTerms`, `TX_VESTING_START` / `_EVENT` / `_ACCELERATION`            | Reused        |
| Secondary sale of an interest                       | `TX_FUND_INTEREST_TRANSFER` (composes `Transfer`)                          | New           |
| Withdrawal, forfeiture                              | `TX_FUND_INTEREST_CANCELLATION` (composes `Cancellation`)                  | New           |
| Portfolio company holding                           | `FundPortfolioInvestment` pointing at the company's own OCF package        | New           |
| Package container                                   | `OCF_FUND_MANIFEST_FILE` plus one file per object family                   | New           |

## The fund package

A fund package is a manifest plus files, using the same `File` references (path and MD5) as an OCF
company package. Stakeholder, vesting terms and financing files are ordinary OCF files.

```mermaid
graph LR
  M[OCF_FUND_MANIFEST_FILE] --> E[OCF_FUND_ENTITIES_FILE]
  M --> C[OCF_FUND_INTEREST_CLASSES_FILE]
  M --> W[OCF_FUND_DISTRIBUTION_WATERFALLS_FILE]
  M --> S[OCF_STAKEHOLDERS_FILE]
  M --> V[OCF_VESTING_TERMS_FILE]
  M --> F[OCF_FINANCINGS_FILE]
  M --> L[OCF_FUND_SIDE_LETTERS_FILE]
  M --> P[OCF_FUND_PORTFOLIO_INVESTMENTS_FILE]
  M --> T[OCF_FUND_TRANSACTIONS_FILE]
```

The fund entities, interest classes, stakeholders and fund transactions files are required.

## Modelling the structure

Each `FundEntity` has an `entity_type` (its role) and a list of directional `relationships` ("this
entity `<relationship>` the related entity"). When a structure vehicle itself holds an interest in
another vehicle (a feeder's interest in its master fund, the GP's interest, a carry vehicle's
special LP interest) it is also represented by a `Stakeholder`, linked through `stakeholder_id`, so
its holdings are ordinary interests.

**A typical buyout structure** (the `samples/funds/buyout` package):

```mermaid
graph TD
  UGP["Harbor Point Capital GP IV Ltd.<br/>GENERAL_PARTNER (Cayman company)"] -->|GENERAL_PARTNER_OF| GP["Harbor Point Capital GP IV, L.P.<br/>GENERAL_PARTNER"]
  GP -->|GENERAL_PARTNER_OF| MAIN["Harbor Point Capital Partners IV, L.P.<br/>MAIN_FUND (Delaware, USD)"]
  LUXGP["Harbor Point IV GP S.à r.l.<br/>GENERAL_PARTNER"] -->|GENERAL_PARTNER_OF| LUX["Fund IV (Lux) SCSp<br/>PARALLEL_FUND (EUR)"]
  LUX -->|PARALLEL_TO| MAIN
  FEED["Fund IV (Cayman) Feeder, L.P.<br/>FEEDER_FUND"] -->|FEEDER_INTO| MAIN
  BLK["HP IV Atlas Blocker Corp.<br/>BLOCKER"] -->|BLOCKER_FOR| FEED
  CO["Fund IV Co-Invest (Atlas), L.P.<br/>CO_INVESTMENT_VEHICLE"] -->|CO_INVESTMENT_VEHICLE_OF| MAIN
  CARRY["Harbor Point IV Carry Partners, L.P.<br/>CARRY_VEHICLE"] -->|CARRY_VEHICLE_OF| MAIN
  CARRY -->|CARRY_VEHICLE_OF| LUX
  MGR["Harbor Point Capital Management LP<br/>MANAGEMENT_COMPANY"] -->|INVESTMENT_MANAGER_OF| MAIN
```

**A typical venture structure** (the `samples/funds/venture` package): a main fund, a founders'
parallel fund on reduced economics, and a single-deal SPV, all managed by one GP whose members hold
vesting carry points.

```mermaid
graph TD
  GP["Northwind Ventures Partners II, LLC<br/>GENERAL_PARTNER<br/>(issues Carried Interest Points)"] -->|GENERAL_PARTNER_OF| F2["Northwind Ventures Fund II, L.P.<br/>MAIN_FUND"]
  GP -->|GENERAL_PARTNER_OF| FF["Founders Fund II, L.P.<br/>PARALLEL_FUND"]
  GP -->|GENERAL_PARTNER_OF| SPV["Falcon Opportunity SPV, LLC<br/>SPECIAL_PURPOSE_VEHICLE"]
  FF -->|PARALLEL_TO| F2
  SPV -->|CO_INVESTMENT_VEHICLE_OF| F2
  MGR["Northwind Ventures Management, LLC<br/>MANAGEMENT_COMPANY"] -->|INVESTMENT_MANAGER_OF| F2
```

Investing vehicles carry `fund_terms`: strategy, vintage, target and hard cap, minimum commitment,
GP commitment, final closing deadline, investment period, term and permitted extensions (each a
period measured from a milestone such as `INITIAL_CLOSING`), recycling cap, organizational expense
cap and key persons.

## Interests and their economics

A `FundInterestClass` belongs to one vehicle and states the currency of its interests. Its
`class_type` is `LIMITED_PARTNER`, `GENERAL_PARTNER`, `CARRIED_INTEREST` or `OTHER`. Every interest
has a capital `commitment_amount` (zero for carry points and nominal GP interests). Interests in
LLC, unit-trust or corporate vehicles, and carry points, also carry a `quantity` denominated by the
class's `quantity_unit` (`UNITS`, `SHARES` or `POINTS`) against an `authorized_quantity`.

**Management fees** are a schedule of periods, each with an annual `rate`, a `basis` (committed
capital, invested capital, contributed capital or NAV), the milestone it `starts_on`, and an
optional `annual_rate_reduction` for step-downs:

```json
"management_fee_terms": {
  "periods": [
    { "rate": "0.02", "basis": "COMMITTED_CAPITAL", "starts_on": "INITIAL_CLOSING" },
    { "rate": "0.015", "basis": "INVESTED_CAPITAL", "starts_on": "INVESTMENT_PERIOD_END" }
  ],
  "payment_frequency": "QUARTERLY",
  "paid_in_advance": true,
  "offset_percentage": "1"
}
```

**Distribution waterfalls** follow the conversion mechanism pattern: a `WaterfallTier` primitive
composed into typed tiers, applied in order. A classic buyout waterfall (8% compounding hurdle, full
catch-up, 80/20):

```json
"tiers": [
  { "type": "RETURN_OF_CAPITAL", "basis": "ALL_CONTRIBUTED_CAPITAL", "includes_fees_and_expenses": true },
  { "type": "PREFERRED_RETURN", "rate": "0.08", "compounding_type": "COMPOUNDING",
    "compounding_period": "ANNUAL", "day_count_convention": "ACTUAL_365" },
  { "type": "CATCH_UP", "general_partner_percentage": "1", "target_carried_interest_percentage": "0.2" },
  { "type": "CARRIED_INTEREST_SPLIT", "carried_interest_percentage": "0.2" }
]
```

Tiered ("premium") venture carry is a sequence of split tiers with increasing ceilings:

```json
"tiers": [
  { "type": "RETURN_OF_CAPITAL", "basis": "ALL_CONTRIBUTED_CAPITAL" },
  { "type": "CARRIED_INTEREST_SPLIT", "carried_interest_percentage": "0.2",
    "ceiling": { "metric": "MULTIPLE_OF_CONTRIBUTED_CAPITAL", "value": "3" } },
  { "type": "CARRIED_INTEREST_SPLIT", "carried_interest_percentage": "0.25" }
]
```

A deal-by-deal ("American") waterfall sets `waterfall_type: "DEAL_BY_DEAL"` and a return of capital
`basis` of `REALIZED_INVESTMENT_CAPITAL`. The waterfall names the vehicle that receives the carry
(`carried_interest_recipient_fund_entity_id`) and its clawback terms (guarantee, net of taxes,
interim clawback, escrow). One waterfall can be shared by parallel funds' classes.

**Side letters** (`FundSideLetter`) bind a stakeholder and one or more vehicles (optionally specific
interests) to typed provisions: fee and carry discounts with machine-readable overrides
(`management_fee_rate`, `carried_interest_percentage`), MFN, co-investment rights, advisory
committee seats, excuse and transfer rights, and regulatory, tax and ESG provisions.

**Investor profiles** on each issuance record what the investor represented when it subscribed:
investor type, regulatory statuses (accredited investor, qualified purchaser, qualified client,
knowledgeable employee, professional investor, non-US person), benefit plan investor and tax-exempt
status, and tax jurisdiction.

## The transaction lifecycle

| Event                                     | Transaction                                                        | Acts on  |
| ----------------------------------------- | ------------------------------------------------------------------ | -------- |
| Investor admitted at a closing            | `TX_FUND_INTEREST_ISSUANCE` (+ `Financing` listing the closing)    | Interest |
| Commitment increased or reduced           | `TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT`                           | Interest |
| Capital call notice                       | `TX_FUND_CAPITAL_CALL` with components by purpose                  | Vehicle  |
| Investor funds a call                     | `TX_FUND_INTEREST_CONTRIBUTION`                                    | Interest |
| Investor fails to fund                    | `TX_FUND_INTEREST_DEFAULT` with remedies                           | Interest |
| Distribution                              | `TX_FUND_DISTRIBUTION` with components by character                | Vehicle  |
| Investor's share of a distribution        | `TX_FUND_INTEREST_DISTRIBUTION`                                    | Interest |
| Income, gain, loss, fees, carry allocated | `TX_FUND_INTEREST_ALLOCATION`                                      | Interest |
| Secondary sale                            | `TX_FUND_INTEREST_TRANSFER` + issuances of the resulting interests | Interest |
| Withdrawal, forfeiture                    | `TX_FUND_INTEREST_CANCELLATION` (+ issuance of any balance)        | Interest |
| Investment period end, key person, term   | `TX_FUND_LIFECYCLE_EVENT`                                          | Vehicle  |
| Carry vesting                             | `TX_VESTING_START`, `TX_VESTING_EVENT`, `TX_VESTING_ACCELERATION`  | Interest |

Calls and contributions use the same component type, so a contribution's purposes reconcile to the
call. Distribution components carry their character (`RETURN_OF_CAPITAL`, `PREFERRED_RETURN`,
`RESIDUAL_PROFIT`, `CATCH_UP`, `CARRIED_INTEREST`, `EQUALIZATION`, ...), whether they are recallable
or in kind, the portfolio investment that produced them, and, for carry, the
`attributable_security_id` of the investor interest whose waterfall produced it.

### Common patterns

-   **Subsequent closing with equalization.** The new investor is admitted with an issuance and
    called for its share of prior capital (`EQUALIZATION`), any fee catch-up, and
    `LATE_CLOSING_INTEREST` marked `outside_commitment: true`. Earlier investors receive a
    distribution of recallable `EQUALIZATION` capital plus their share of the late-closing interest.
-   **Subscription line.** Investments made before the first call are repaid by a call component
    with purpose `BRIDGE_FACILITY_REPAYMENT`, linked to the portfolio investment.
-   **Default.** `TX_FUND_INTEREST_DEFAULT` records the unfunded amount and remedies; a reduction of
    commitment remedy is a `TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT`.
-   **Secondary transfer.** As with OCF stock transfers, the transferee's interest and the
    transferor's balance are created by issuances, and the transfer names them in
    `resulting_security_ids` and `balance_security_id`. Each resulting interest inherits a pro rata
    share (by commitment, or by quantity for zero-commitment interests) of the transferred
    interest's contributions, distributions and allocations.
-   **Feeder pass-through.** The feeder holds an LP interest in the main fund; fees and carry are
    charged there, and the feeder mirrors calls and distributions to its own investors.
-   **Carry points.** The carry vehicle (or GP) issues `CARRIED_INTEREST` points with a zero
    commitment and `vesting_terms_id`. A departing professional's unvested points are cancelled and
    the vested points re-issued as the balance interest.

## Deriving the cap table

For each interest, as of any date:

-   **Contributions toward the commitment** = contributions − components marked `outside_commitment`
-   **Unfunded commitment** = commitment − contributions toward the commitment + recallable
    distributions
-   **Capital account** = contributions toward the commitment + net allocations − distributions
    (late-closing interest paid and received passes between partners and is excluded)

Vehicle and class totals sum the outstanding interests. Transferred and cancelled interests remain
in the history, and their successors carry their share of it.

## Reference implementation

`utils/fund-tools` is a dependency-free TypeScript reference implementation, used by the tests and
available for reuse:

| Module              | Purpose                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Decimal`           | Exact BigInt fixed-point arithmetic for OCF `Numeric` values (no floating point).                                                                                                                                                                                                     |
| `FundPackage`       | Loads a fund manifest and its files, verifying MD5 checksums and file types and refusing paths outside the package; indexes objects.                                                                                                                                                  |
| `SchemaValidator`   | Validates files and objects against the JSON schemas with per-item errors.                                                                                                                                                                                                            |
| `Ledger`/`CapTable` | Replays transactions into per-interest ledgers (apportioning history across transfers and cancellations) and builds vehicle and class cap tables as of any date.                                                                                                                      |
| `Waterfall`         | Runs a waterfall for an investor: IRR-style compounding hurdle measured from each contribution date, full or partial catch-up, tiered carry by multiple; `InterestWaterfall` feeds it from a ledger with side letter carry overrides so recorded splits can be checked to the cent.   |
| `Integrity`         | Cross-object rules JSON Schema cannot express: references, security lifecycles, component and call/distribution reconciliation, transfer and balance arithmetic, over-contribution, relationship cycles, waterfall coherence, minimum commitments, hard cap, carry points authorized. |
| `Compliance`        | ERISA 25% benefit plan investor screen per class, disregarding sponsor holdings and looking through feeder vehicles.                                                                                                                                                                  |

```ts
import { FundPackage, buildCapTable, checkFundPackage } from "./utils/fund-tools/index.js";

const pkg = FundPackage.load("samples/funds/buyout/Manifest.ocf.json");
const issues = checkFundPackage(pkg).filter((i) => i.severity === "ERROR");
const capTable = buildCapTable(pkg, { asOf: "2026-03-31" });
```

## Samples

-   `samples/funds/venture`: Northwind Ventures Fund II, with a founders' parallel fund, a Falcon
    SPV, GP carry points with vesting, a second closing with equalization and late-closing interest,
    a secondary sale of half an interest, a fee side letter, and a full realization under a 20%/25%
    tiered carry waterfall (and a deal-by-deal SPV waterfall).
-   `samples/funds/buyout`: Harbor Point Capital Partners IV, with a Delaware main fund, a EUR
    Luxembourg parallel fund sharing the waterfall, a Cayman feeder and blocker, layered general
    partners, a co-investment vehicle, a carry vehicle with vesting points and a forfeiture, a
    subscription line repayment, an investor default with a commitment reduction, an anchor side
    letter with a 15% carry rate, and a realization under an 8% compounding hurdle with a full
    catch-up. Benefit plan investors exceed 25% of the main fund's LP class, which the integrity
    checker reports as a warning.

## Not yet modelled

These are deliberate scope limits and open questions for the Technical Working Group:

-   **Fee computation.** Fee terms are structured, but the amount of each fee is recorded as a
    contribution or allocation rather than calculated by the tools.
-   **IRR-based tier ceilings and custom tiers** are representable but not computed by the reference
    waterfall.
-   **Clawback computation**, GP tax distributions and escrow balances.
-   **Portfolio valuation and NAV.** Unrealized gains are recorded through allocations; there is no
    fair value object for portfolio investments.
-   **Excuse and exclusion** from specific investments, and per-investment apportionment of proceeds
    (the caller supplies each interest's share).
-   **Carry vehicle distributions** to points holders and the effect of vesting on them.
-   **Tax and book capital accounts** are not distinguished.
