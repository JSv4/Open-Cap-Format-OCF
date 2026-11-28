import Decimal from "./Decimal.js";
import { compareDates } from "./Dates.js";
import { buildCapTable } from "./CapTable.js";
import { benefitPlanInvestorTest } from "./Compliance.js";
import FundPackage from "./FundPackage.js";
import {
  CapitalCallComponent,
  DistributionComponent,
  FundCapitalCall,
  FundDistribution,
  FundEntityTransaction,
  FundInterestCancellation,
  FundInterestCommitmentAdjustment,
  FundInterestContribution,
  FundInterestDefault,
  FundInterestDistribution,
  FundInterestIssuance,
  FundInterestTransfer,
  Monetary,
  OcfObject,
  SECURITY_TRANSACTION_TYPES,
  ENTITY_TRANSACTION_TYPES,
  SecurityTransaction,
} from "./Model.js";

export type Severity = "ERROR" | "WARNING";

export interface IntegrityIssue {
  severity: Severity;
  code: string;
  message: string;
  object_id?: string;
  security_id?: string;
}

export interface IntegrityOptions {
  /** Only consider transactions dated on or before this date. */
  asOf?: string;
}

const HIERARCHICAL_RELATIONSHIPS = ["FEEDER_INTO", "GENERAL_PARTNER_OF"];

/**
 * Checks the cross-object rules of an OCF fund package that JSON Schema
 * cannot express: references between objects, security lifecycles,
 * arithmetic (components, reconciliations, commitments), structure graphs,
 * waterfall coherence and threshold tests. Returns every issue found;
 * a package is consistent when no ERROR issues are returned.
 */
export function checkFundPackage(
  pkg: FundPackage,
  options: IntegrityOptions = {}
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (
    severity: Severity,
    code: string,
    message: string,
    object_id?: string,
    security_id?: string
  ) => issues.push({ severity, code, message, object_id, security_id });

  const transactions = pkg.transactions.filter(
    (tx) =>
      options.asOf === undefined || compareDates(tx.date, options.asOf) <= 0
  );
  const byId = new Map<string, OcfObject>();
  for (const object of pkg.objects) {
    if (byId.has(object.id)) {
      add(
        "ERROR",
        "DUPLICATE_ID",
        `Object id ${object.id} is used more than once`,
        object.id
      );
    }
    byId.set(object.id, object);
  }
  const idsOfType = (type: string) =>
    new Set(
      transactions.filter((tx) => tx.object_type === type).map((tx) => tx.id)
    );
  const capitalCallIds = idsOfType("TX_FUND_CAPITAL_CALL");
  const fundDistributionIds = idsOfType("TX_FUND_DISTRIBUTION");
  const issuanceIds = idsOfType("TX_FUND_INTEREST_ISSUANCE");
  const issuedSecurityIds = new Set(
    transactions
      .filter((tx) => tx.object_type === "TX_FUND_INTEREST_ISSUANCE")
      .map((tx) => (tx as FundInterestIssuance).security_id)
  );

  const ref = (
    objectId: string,
    field: string,
    value: string | undefined,
    known: { has(key: string): boolean },
    label: string
  ) => {
    if (value !== undefined && !known.has(value)) {
      add(
        "ERROR",
        "UNKNOWN_REFERENCE",
        `${objectId}.${field} references unknown ${label} ${value}`,
        objectId
      );
    }
  };

  // --- Structure -----------------------------------------------------------
  for (const entity of pkg.entities.values()) {
    ref(
      entity.id,
      "stakeholder_id",
      entity.stakeholder_id,
      pkg.stakeholders,
      "Stakeholder"
    );
    for (const id of entity.fund_terms?.key_person_stakeholder_ids ?? []) {
      ref(
        entity.id,
        "fund_terms.key_person_stakeholder_ids",
        id,
        pkg.stakeholders,
        "Stakeholder"
      );
    }
    for (const relationship of entity.relationships ?? []) {
      if (relationship.related_fund_entity_id === entity.id) {
        add(
          "ERROR",
          "SELF_RELATIONSHIP",
          `${entity.id} declares a ${relationship.relationship_type} relationship with itself`,
          entity.id
        );
      }
      ref(
        entity.id,
        "relationships.related_fund_entity_id",
        relationship.related_fund_entity_id,
        pkg.entities,
        "FundEntity"
      );
    }
  }
  for (const relationshipType of HIERARCHICAL_RELATIONSHIPS) {
    const cycle = findCycle(pkg, relationshipType);
    if (cycle) {
      add(
        "ERROR",
        "RELATIONSHIP_CYCLE",
        `${relationshipType} relationships form a cycle: ${cycle.join(" -> ")}`,
        cycle[0]
      );
    }
  }

  // --- Terms -----------------------------------------------------------------
  for (const interestClass of pkg.classes.values()) {
    ref(
      interestClass.id,
      "fund_entity_id",
      interestClass.fund_entity_id,
      pkg.entities,
      "FundEntity"
    );
    ref(
      interestClass.id,
      "distribution_waterfall_id",
      interestClass.distribution_waterfall_id,
      pkg.waterfalls,
      "FundDistributionWaterfall"
    );
    for (const period of interestClass.management_fee_terms?.periods ?? []) {
      if (period.starts_on === "SPECIFIC_DATE" && !period.start_date) {
        add(
          "ERROR",
          "FEE_PERIOD_START_DATE_MISSING",
          `${interestClass.id} has a management fee period starting on SPECIFIC_DATE without a start_date`,
          interestClass.id
        );
      }
    }
  }
  for (const waterfall of pkg.waterfalls.values()) {
    ref(
      waterfall.id,
      "carried_interest_recipient_fund_entity_id",
      waterfall.carried_interest_recipient_fund_entity_id,
      pkg.entities,
      "FundEntity"
    );
    let lastCeiling: Decimal | undefined;
    waterfall.tiers.forEach((tier, index) => {
      if (tier.type === "CARRIED_INTEREST_SPLIT") {
        if (!tier.ceiling && index !== waterfall.tiers.length - 1) {
          add(
            "ERROR",
            "WATERFALL_UNCAPPED_TIER_NOT_LAST",
            `${waterfall.id} tier ${index} has no ceiling but is followed by further tiers`,
            waterfall.id
          );
        }
        if (tier.ceiling?.metric === "MULTIPLE_OF_CONTRIBUTED_CAPITAL") {
          const value = Decimal.from(tier.ceiling.value);
          if (lastCeiling && value.lte(lastCeiling)) {
            add(
              "ERROR",
              "WATERFALL_CEILINGS_NOT_INCREASING",
              `${waterfall.id} tier ${index} ceiling ${tier.ceiling.value} does not exceed the previous ceiling`,
              waterfall.id
            );
          }
          lastCeiling = value;
        }
      }
      if (
        tier.type === "CATCH_UP" &&
        Decimal.from(tier.general_partner_percentage).lte(
          tier.target_carried_interest_percentage
        )
      ) {
        add(
          "ERROR",
          "WATERFALL_CATCH_UP_INVALID",
          `${waterfall.id} tier ${index} catch-up share must exceed its target carried interest percentage`,
          waterfall.id
        );
      }
      if (
        tier.type === "PREFERRED_RETURN" &&
        tier.compounding_type === "COMPOUNDING" &&
        !tier.compounding_period
      ) {
        add(
          "WARNING",
          "PREFERRED_RETURN_COMPOUNDING_PERIOD_MISSING",
          `${waterfall.id} tier ${index} compounds without a compounding_period; annual compounding is assumed`,
          waterfall.id
        );
      }
    });
  }
  for (const letter of pkg.sideLetters.values()) {
    ref(
      letter.id,
      "stakeholder_id",
      letter.stakeholder_id,
      pkg.stakeholders,
      "Stakeholder"
    );
    for (const id of letter.fund_entity_ids)
      ref(letter.id, "fund_entity_ids", id, pkg.entities, "FundEntity");
    for (const id of letter.security_ids ?? [])
      ref(letter.id, "security_ids", id, issuedSecurityIds, "security");
  }
  for (const investment of pkg.portfolioInvestments.values()) {
    for (const participation of investment.participations) {
      ref(
        investment.id,
        "participations.fund_entity_id",
        participation.fund_entity_id,
        pkg.entities,
        "FundEntity"
      );
    }
  }
  for (const financing of pkg.financings.values()) {
    for (const id of financing.issuance_ids) {
      ref(
        financing.id,
        "issuance_ids",
        id,
        issuanceIds,
        "FundInterestIssuance"
      );
    }
  }

  // --- Transactions ----------------------------------------------------------
  const currencyOf = (securityId: string) =>
    pkg.classOfSecurity(securityId)?.currency;
  const checkCurrency = (
    tx: OcfObject,
    label: string,
    money: Monetary | undefined,
    expected: string | undefined,
    securityId?: string
  ) => {
    if (money && expected && money.currency !== expected) {
      add(
        "ERROR",
        "CURRENCY_MISMATCH",
        `${tx.id}.${label} is in ${money.currency} but the ${
          securityId ? "interest class" : "vehicle"
        } is denominated in ${expected}`,
        tx.id,
        securityId
      );
    }
  };
  const checkComponents = (
    tx: OcfObject,
    amount: Monetary,
    components: (CapitalCallComponent | DistributionComponent)[] | undefined,
    expectedCurrency: string | undefined,
    securityId?: string
  ) => {
    if (!components || components.length === 0) return;
    components.forEach((c, i) => {
      checkCurrency(
        tx,
        `components[${i}].amount`,
        c.amount,
        expectedCurrency,
        securityId
      );
      ref(
        tx.id,
        `components[${i}].portfolio_investment_id`,
        c.portfolio_investment_id,
        pkg.portfolioInvestments,
        "FundPortfolioInvestment"
      );
      if ("attributable_security_id" in c) {
        ref(
          tx.id,
          `components[${i}].attributable_security_id`,
          c.attributable_security_id,
          issuedSecurityIds,
          "security"
        );
      }
    });
    const total = Decimal.sum(components.map((c) => c.amount.amount));
    if (!total.eq(amount.amount)) {
      add(
        "ERROR",
        "COMPONENT_SUM_MISMATCH",
        `${tx.id} components sum to ${total.toFixed(2)} but amount is ${
          amount.amount
        }`,
        tx.id,
        securityId
      );
    }
  };

  const issuanceDate = new Map<string, string>();
  for (const tx of transactions) {
    if (tx.object_type === "TX_FUND_INTEREST_ISSUANCE") {
      const issuance = tx as FundInterestIssuance;
      if (!issuanceDate.has(issuance.security_id))
        issuanceDate.set(issuance.security_id, issuance.date);
      ref(
        issuance.id,
        "fund_interest_class_id",
        issuance.fund_interest_class_id,
        pkg.classes,
        "FundInterestClass"
      );
      ref(
        issuance.id,
        "stakeholder_id",
        issuance.stakeholder_id,
        pkg.stakeholders,
        "Stakeholder"
      );
      ref(
        issuance.id,
        "vesting_terms_id",
        issuance.vesting_terms_id,
        pkg.vestingTerms,
        "VestingTerms"
      );
      checkCurrency(
        issuance,
        "commitment_amount",
        issuance.commitment_amount,
        currencyOf(issuance.security_id),
        issuance.security_id
      );
    }
  }

  for (const tx of transactions) {
    if (ENTITY_TRANSACTION_TYPES.has(tx.object_type)) {
      const entityTx = tx as FundEntityTransaction;
      ref(
        tx.id,
        "fund_entity_id",
        entityTx.fund_entity_id,
        pkg.entities,
        "FundEntity"
      );
      const baseCurrency = pkg.entities.get(
        entityTx.fund_entity_id
      )?.base_currency;
      if (tx.object_type === "TX_FUND_CAPITAL_CALL") {
        const call = tx as FundCapitalCall;
        checkCurrency(call, "amount", call.amount, baseCurrency);
        checkComponents(call, call.amount, call.components, baseCurrency);
        for (const classId of call.fund_interest_class_ids ?? []) {
          ref(
            call.id,
            "fund_interest_class_ids",
            classId,
            pkg.classes,
            "FundInterestClass"
          );
        }
        if (compareDates(call.due_date, call.date) < 0) {
          add(
            "ERROR",
            "CALL_DUE_BEFORE_NOTICE",
            `${call.id} is due before its notice date`,
            call.id
          );
        }
      } else if (tx.object_type === "TX_FUND_DISTRIBUTION") {
        const distribution = tx as FundDistribution;
        checkCurrency(
          distribution,
          "amount",
          distribution.amount,
          baseCurrency
        );
        checkComponents(
          distribution,
          distribution.amount,
          distribution.components,
          baseCurrency
        );
      }
      continue;
    }
    if (!SECURITY_TRANSACTION_TYPES.has(tx.object_type)) continue;

    const securityTx = tx as SecurityTransaction;
    const securityId = securityTx.security_id;
    const issued = issuanceDate.get(securityId);
    if (issued && compareDates(tx.date, issued) < 0) {
      add(
        "ERROR",
        "SECURITY_EVENT_BEFORE_ISSUANCE",
        `${tx.id} is dated ${tx.date}, before security ${securityId} was issued on ${issued}`,
        tx.id,
        securityId
      );
    }
    const currency = currencyOf(securityId);
    const entityId = pkg.entityOfSecurity(securityId)?.id;
    const sameEntity = (other: OcfObject | undefined, label: string) => {
      const otherEntity = (other as FundEntityTransaction | undefined)
        ?.fund_entity_id;
      if (other && entityId && otherEntity !== entityId) {
        add(
          "ERROR",
          "ENTITY_MISMATCH",
          `${tx.id} is on an interest in ${entityId} but its ${label} ${other.id} is for ${otherEntity}`,
          tx.id,
          securityId
        );
      }
    };

    switch (tx.object_type) {
      case "TX_FUND_INTEREST_CONTRIBUTION": {
        const contribution = tx as FundInterestContribution;
        ref(
          tx.id,
          "capital_call_id",
          contribution.capital_call_id,
          capitalCallIds,
          "FundCapitalCall"
        );
        const call = contribution.capital_call_id
          ? (byId.get(contribution.capital_call_id) as
              | FundCapitalCall
              | undefined)
          : undefined;
        sameEntity(call, "capital call");
        const classId = pkg.classOfSecurity(securityId)?.id;
        if (
          call?.fund_interest_class_ids &&
          classId &&
          !call.fund_interest_class_ids.includes(classId)
        ) {
          add(
            "ERROR",
            "CONTRIBUTION_CLASS_NOT_CALLED",
            `${tx.id} funds call ${call.id}, which does not call class ${classId}`,
            tx.id,
            securityId
          );
        }
        checkCurrency(tx, "amount", contribution.amount, currency, securityId);
        checkComponents(
          tx,
          contribution.amount,
          contribution.components,
          currency,
          securityId
        );
        break;
      }
      case "TX_FUND_INTEREST_DEFAULT": {
        const fundDefault = tx as FundInterestDefault;
        ref(
          tx.id,
          "capital_call_id",
          fundDefault.capital_call_id,
          capitalCallIds,
          "FundCapitalCall"
        );
        sameEntity(byId.get(fundDefault.capital_call_id), "capital call");
        checkCurrency(
          tx,
          "amount_in_default",
          fundDefault.amount_in_default,
          currency,
          securityId
        );
        break;
      }
      case "TX_FUND_INTEREST_DISTRIBUTION": {
        const distribution = tx as FundInterestDistribution;
        ref(
          tx.id,
          "fund_distribution_id",
          distribution.fund_distribution_id,
          fundDistributionIds,
          "FundDistribution"
        );
        sameEntity(
          distribution.fund_distribution_id
            ? byId.get(distribution.fund_distribution_id)
            : undefined,
          "fund distribution"
        );
        checkCurrency(tx, "amount", distribution.amount, currency, securityId);
        checkCurrency(
          tx,
          "withholding_amount",
          distribution.withholding_amount,
          currency,
          securityId
        );
        checkComponents(
          tx,
          distribution.amount,
          distribution.components,
          currency,
          securityId
        );
        break;
      }
      case "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT":
        checkCurrency(
          tx,
          "new_commitment_amount",
          (tx as FundInterestCommitmentAdjustment).new_commitment_amount,
          currency,
          securityId
        );
        break;
      case "TX_FUND_INTEREST_TRANSFER":
      case "TX_FUND_INTEREST_CANCELLATION":
        checkCurrency(
          tx,
          "commitment_amount",
          (tx as FundInterestTransfer).commitment_amount,
          currency,
          securityId
        );
        break;
    }
  }

  // --- Ledger, commitments and reconciliation --------------------------------
  const capTable = buildCapTable(pkg, {
    asOf: options.asOf,
    includeClosed: true,
  });
  const ledger = capTable.ledger;
  for (const issue of ledger.issues) {
    add(
      "ERROR",
      issue.code,
      issue.message,
      issue.transaction_id,
      issue.security_id
    );
  }

  for (const tx of transactions) {
    if (
      tx.object_type !== "TX_FUND_INTEREST_TRANSFER" &&
      tx.object_type !== "TX_FUND_INTEREST_CANCELLATION"
    )
      continue;
    const move = tx as FundInterestTransfer | FundInterestCancellation;
    const source = ledger.interests.get(move.security_id);
    if (!source || source.commitment.isZero()) continue;
    const moved = Decimal.from(move.commitment_amount.amount);
    if (moved.gt(source.commitment)) {
      add(
        "ERROR",
        "COMMITMENT_MOVE_EXCEEDS_COMMITMENT",
        `${tx.id} moves ${
          move.commitment_amount.amount
        } of a ${source.commitment.toFixed(2)} commitment`,
        tx.id,
        move.security_id
      );
    }
    const sizeOf = (id: string) =>
      ledger.interests.get(id)?.issuance.commitment_amount.amount ?? "0";
    if (tx.object_type === "TX_FUND_INTEREST_TRANSFER") {
      const transfer = tx as FundInterestTransfer;
      const resulting = Decimal.sum(
        transfer.resulting_security_ids.map(sizeOf)
      );
      if (!resulting.eq(moved)) {
        add(
          "ERROR",
          "TRANSFER_COMMITMENT_MISMATCH",
          `${tx.id} transfers ${
            transfer.commitment_amount.amount
          } but its resulting interests total ${resulting.toFixed(2)}`,
          tx.id,
          transfer.security_id
        );
      }
      for (const id of transfer.resulting_security_ids) {
        if (
          ledger.interests.get(id) &&
          ledger.interests.get(id)!.issuance.fund_interest_class_id !==
            source.issuance.fund_interest_class_id
        ) {
          add(
            "ERROR",
            "TRANSFER_CLASS_MISMATCH",
            `${tx.id} resulting interest ${id} is not in the class of the transferred interest`,
            tx.id,
            id
          );
        }
      }
    }
    const expectedBalance = source.commitment.minus(moved);
    const balance = move.balance_security_id
      ? Decimal.from(sizeOf(move.balance_security_id))
      : Decimal.ZERO;
    if (!balance.eq(expectedBalance)) {
      add(
        "ERROR",
        "BALANCE_COMMITMENT_MISMATCH",
        `${tx.id} leaves a ${expectedBalance.toFixed(
          2
        )} balance but its balance interest has a ${balance.toFixed(
          2
        )} commitment`,
        tx.id,
        move.security_id
      );
    }
  }

  for (const entity of capTable.entities) {
    for (const position of entity.interests) {
      if (position.unfunded_commitment.isNegative()) {
        add(
          "ERROR",
          "CONTRIBUTIONS_EXCEED_COMMITMENT",
          `${
            position.security_id
          } has contributed ${position.unfunded_commitment
            .negated()
            .toFixed(2)} more than its commitment`,
          undefined,
          position.security_id
        );
      }
    }
  }

  for (const call of transactions.filter(
    (tx) => tx.object_type === "TX_FUND_CAPITAL_CALL"
  ) as FundCapitalCall[]) {
    const funded = Decimal.sum(
      transactions
        .filter(
          (tx) =>
            tx.object_type === "TX_FUND_INTEREST_CONTRIBUTION" &&
            (tx as FundInterestContribution).capital_call_id === call.id
        )
        .map((tx) => (tx as FundInterestContribution).amount.amount)
    );
    const defaulted = Decimal.sum(
      transactions
        .filter(
          (tx) =>
            tx.object_type === "TX_FUND_INTEREST_DEFAULT" &&
            (tx as FundInterestDefault).capital_call_id === call.id
        )
        .map((tx) => (tx as FundInterestDefault).amount_in_default.amount)
    );
    if (!funded.plus(defaulted).eq(call.amount.amount)) {
      add(
        "WARNING",
        "CAPITAL_CALL_UNRECONCILED",
        `${call.id} called ${
          call.amount.amount
        }; contributions (${funded.toFixed(
          2
        )}) and defaults (${defaulted.toFixed(2)}) total ${funded
          .plus(defaulted)
          .toFixed(2)}`,
        call.id
      );
    }
  }
  for (const distribution of transactions.filter(
    (tx) => tx.object_type === "TX_FUND_DISTRIBUTION"
  ) as FundDistribution[]) {
    const paid = Decimal.sum(
      transactions
        .filter(
          (tx) =>
            tx.object_type === "TX_FUND_INTEREST_DISTRIBUTION" &&
            (tx as FundInterestDistribution).fund_distribution_id ===
              distribution.id
        )
        .map((tx) => (tx as FundInterestDistribution).amount.amount)
    );
    if (!paid.eq(distribution.amount.amount)) {
      add(
        "WARNING",
        "DISTRIBUTION_UNRECONCILED",
        `${distribution.id} distributed ${
          distribution.amount.amount
        } but interest distributions total ${paid.toFixed(2)}`,
        distribution.id
      );
    }
  }

  // --- Holdings, caps and thresholds -----------------------------------------
  const closingIssuanceIds = new Set(
    [...pkg.financings.values()].flatMap((f) => f.issuance_ids)
  );
  for (const entity of capTable.entities) {
    const fundEntity = pkg.entities.get(entity.fund_entity_id);
    for (const position of entity.interests) {
      if (position.status !== "OUTSTANDING") continue;
      const holder = pkg.entityForStakeholder(position.stakeholder_id);
      if (holder && fundEntity && !related(holder.id, fundEntity.id, pkg)) {
        add(
          "WARNING",
          "HOLDER_RELATIONSHIP_MISSING",
          `${holder.id} holds ${position.security_id} in ${fundEntity.id} but no relationship between them is declared`,
          holder.id,
          position.security_id
        );
      }
      const interestClass = pkg.classes.get(position.fund_interest_class_id);
      const issuance = pkg.issuancesBySecurityId.get(position.security_id);
      const minimum =
        interestClass?.minimum_commitment ??
        fundEntity?.fund_terms?.minimum_commitment;
      if (
        issuance &&
        minimum &&
        interestClass?.class_type === "LIMITED_PARTNER" &&
        closingIssuanceIds.has(issuance.id) &&
        Decimal.from(issuance.commitment_amount.amount).lt(minimum.amount)
      ) {
        add(
          "WARNING",
          "COMMITMENT_BELOW_MINIMUM",
          `${position.security_id} commitment ${issuance.commitment_amount.amount} is below the ${minimum.amount} minimum`,
          issuance.id,
          position.security_id
        );
      }
    }
    for (const classId of Object.keys(entity.totals_by_class)) {
      const interestClass = pkg.classes.get(classId);
      if (!interestClass?.authorized_quantity) continue;
      const issuedQuantity = Decimal.sum(
        entity.interests
          .filter(
            (p) =>
              p.status === "OUTSTANDING" && p.fund_interest_class_id === classId
          )
          .map((p) => p.quantity ?? Decimal.ZERO)
      );
      if (issuedQuantity.gt(interestClass.authorized_quantity)) {
        add(
          "ERROR",
          "QUANTITY_EXCEEDS_AUTHORIZED",
          `${classId} has ${issuedQuantity.toNumeric()} outstanding against ${
            interestClass.authorized_quantity
          } authorized`,
          classId
        );
      }
    }

    const hardCap = fundEntity?.fund_terms?.hard_cap;
    if (fundEntity && hardCap) {
      const parallel = parallelEntities(fundEntity.id, pkg);
      const aggregate = Decimal.sum(
        capTable.entities
          .filter(
            (e) =>
              e.fund_entity_id === fundEntity.id ||
              parallel.has(e.fund_entity_id)
          )
          .flatMap((e) => e.interests)
          .filter(
            (p) =>
              p.status === "OUTSTANDING" &&
              p.class_type !== "CARRIED_INTEREST" &&
              p.currency === hardCap.currency
          )
          .map((p) => p.commitment)
      );
      if (aggregate.gt(hardCap.amount)) {
        add(
          "WARNING",
          "HARD_CAP_EXCEEDED",
          `${fundEntity.id} and its parallel vehicles have ${aggregate.toFixed(
            2
          )} of commitments against a ${hardCap.amount} hard cap`,
          fundEntity.id
        );
      }
    }

    if (fundEntity) {
      for (const result of benefitPlanInvestorTest(pkg, fundEntity.id, {
        asOf: options.asOf,
      })) {
        if (result.significant) {
          add(
            "WARNING",
            "BENEFIT_PLAN_INVESTOR_THRESHOLD",
            `Benefit plan investors hold ${result.percentage
              .times(100)
              .toFixed(2)}% of ${result.fund_interest_class_id} in ${
              fundEntity.id
            }`,
            result.fund_interest_class_id
          );
        }
      }
    }
  }

  return issues;
}

function related(a: string, b: string, pkg: FundPackage): boolean {
  const declares = (from: string, to: string) =>
    (pkg.entities.get(from)?.relationships ?? []).some(
      (r) => r.related_fund_entity_id === to
    );
  return declares(a, b) || declares(b, a);
}

function parallelEntities(entityId: string, pkg: FundPackage): Set<string> {
  const result = new Set<string>();
  for (const entity of pkg.entities.values()) {
    for (const r of entity.relationships ?? []) {
      if (r.relationship_type !== "PARALLEL_TO") continue;
      if (entity.id === entityId) result.add(r.related_fund_entity_id);
      if (r.related_fund_entity_id === entityId) result.add(entity.id);
    }
  }
  return result;
}

function findCycle(
  pkg: FundPackage,
  relationshipType: string
): string[] | undefined {
  const edges = new Map<string, string[]>();
  for (const entity of pkg.entities.values()) {
    edges.set(
      entity.id,
      (entity.relationships ?? [])
        .filter((r) => r.relationship_type === relationshipType)
        .map((r) => r.related_fund_entity_id)
    );
  }
  const state = new Map<string, "visiting" | "done">();
  const path: string[] = [];
  const visit = (node: string): string[] | undefined => {
    if (state.get(node) === "done") return undefined;
    if (state.get(node) === "visiting")
      return [...path.slice(path.indexOf(node)), node];
    state.set(node, "visiting");
    path.push(node);
    for (const next of edges.get(node) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    path.pop();
    state.set(node, "done");
    return undefined;
  };
  for (const node of edges.keys()) {
    const cycle = visit(node);
    if (cycle) return cycle;
  }
  return undefined;
}
