import { z } from "zod";
import { canInferOpeningInvestmentUnits, investmentUnitGapBetween, investmentUnitOpeningIndex } from "./investmentUnitOpening";
import { optionalIsinSchema } from "./isin";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected an ISO date");
const isoTimestamp = z.string().datetime();
const id = z.string().uuid();
const money = z.number().finite().nonnegative().max(1_000_000_000_000);
const waterCubicMeters = z.number().finite().nonnegative().max(1_000_000_000)
  .refine((value) => Math.abs(value * 1_000 - Math.round(value * 1_000)) < 1e-7, "At most three decimal places");
const waterMoney = money
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7, "At most two decimal places");
export const investmentQuantitySchema = z.number().finite().nonnegative().max(1_000_000_000_000)
  .refine((value) => value === Number(value.toFixed(8)), "At most eight decimal places");
const signedMoney = z.number().finite().min(-1_000_000_000_000).max(1_000_000_000_000);
const text = z.string().trim().min(1).max(240);
const notes = z.string().trim().max(2_000).default("");
const calendarYear = z.number().int().min(1900).max(9999);

export const FINANCE_SCHEMA_VERSION = 19;

export const categorySchema = z.object({
  id,
  nameIt: text,
  nameEn: text,
  kind: z.enum(["income", "expense", "both"]),
  active: z.boolean(),
});

export const paymentMethodSchema = z.object({
  id,
  name: text,
  kind: z.enum(["cash", "card", "bank_transfer", "direct_debit", "digital_wallet", "other"]),
  active: z.boolean(),
});

export const investmentTypeSchema = z.object({
  id,
  nameIt: text,
  nameEn: text,
  code: z.string().trim().min(1).max(40).regex(/^[a-z0-9_-]+$/),
  active: z.boolean(),
});

export const taxTypeSchema = z.object({
  id,
  name: text,
  appliesTo: z.enum(["all", "residence", "rental"]),
  installments: z.number().int().min(1).max(24),
  active: z.boolean(),
});

export const accountSchema = z.object({
  id,
  name: text,
  kind: z.enum(["bank", "cash", "card", "digital_wallet", "other"]),
  defaultFundingAccountId: id.optional(),
  currency: z.string().length(3).default("EUR"),
  openingBalance: signedMoney,
  active: z.boolean(),
  openedAt: isoDate,
  closedAt: isoDate.optional(),
  notes,
});

export const transactionSchema = z.object({
  id,
  date: isoDate,
  dueDate: isoDate.optional(),
  description: text,
  categoryId: id,
  paymentMethodId: id,
  accountId: id.optional(),
  destinationAccountId: id.optional(),
  kind: z.enum(["income", "expense", "transfer"]),
  cashFlowDirection: z.enum(["inflow", "outflow", "neutral"]).optional(),
  amount: money.positive(),
  currency: z.string().length(3).default("EUR"),
  recurringId: id.optional(),
  propertyId: id.optional(),
  propertyEntryId: id.optional(),
  investmentId: id.optional(),
  investmentEntryId: id.optional(),
  vehicleId: id.optional(),
  vehicleEntryId: id.optional(),
  sharedExpenseId: id.optional(),
  planned: z.boolean().optional(),
  shared: z.boolean().optional(),
  sharedPaidBy: z.enum(["owner", "partner"]).optional(),
  sharedSettled: z.boolean().optional(),
  notes,
  createdAt: isoTimestamp,
  updatedAt: isoTimestamp,
});

export const propertySchema = z.object({
  id,
  name: text,
  kind: z.enum(["apartment", "house", "garage", "land", "commercial", "other"]),
  usage: z.enum(["residence", "rental", "other"]).optional(),
  address: z.string().trim().max(320).optional(),
  areaSqm: z.number().finite().positive().max(1_000_000).optional(),
  ownershipShare: z.number().finite().min(0).max(1),
  cadastralValue: money.optional(),
  expectedMonthlyRent: money.optional(),
  rentDueDay: z.number().int().min(1).max(31).optional(),
  purchaseDate: isoDate.optional(),
  purchasePrice: money,
  active: z.boolean(),
  closedAt: isoDate.optional(),
  notes,
});

export const propertyEntrySchema = z.object({
  id,
  propertyId: id,
  date: isoDate,
  dueDate: isoDate.optional(),
  kind: z.enum(["income", "expense", "valuation", "consumption"]),
  category: text,
  categoryId: id.optional(),
  description: text,
  amount: money,
  quantity: z.number().finite().nonnegative().max(1_000_000_000).optional(),
  unit: z.string().trim().max(24).optional(),
  detailKind: z.enum(["utility_electricity", "utility_gas", "utility_water", "utility_phone_internet"]).optional(),
  taxTypeId: id.optional(),
  taxInstallmentNumber: z.number().int().min(1).max(24).optional(),
  valuePerSqm: money.optional(),
  electricityKwhF1: z.number().finite().nonnegative().max(1_000_000_000).optional(),
  electricityKwhF2: z.number().finite().nonnegative().max(1_000_000_000).optional(),
  electricityKwhF3: z.number().finite().nonnegative().max(1_000_000_000).optional(),
  electricityKwhF23: z.number().finite().nonnegative().max(1_000_000_000).optional(),
  paymentMethodId: id.optional(),
  accountId: id.optional(),
  transactionId: id.optional(),
  isCommonExpense: z.boolean().optional(),
  notes,
}).superRefine((value, context) => {
  if ((value.kind === "income" || value.kind === "expense") && (!value.paymentMethodId || !value.categoryId)) {
    context.addIssue({ code: "custom", message: "Category and payment method are required for monetary property entries", path: ["paymentMethodId"] });
  }
  if (value.taxTypeId && (value.kind !== "expense" || value.detailKind)) {
    context.addIssue({ code: "custom", message: "A property tax must be an expense and cannot also be a utility", path: ["taxTypeId"] });
  }
  if (value.taxInstallmentNumber && !value.taxTypeId) {
    context.addIssue({ code: "custom", message: "A tax installment requires a tax type", path: ["taxInstallmentNumber"] });
  }
});

const heatingCost = money.refine((value) => value === Number(value.toFixed(2)), "At most two decimal places");
const heatingDate = z.iso.date().refine((value) => calendarYear.safeParse(Number(value.slice(0, 4))).success, "Date outside the supported years");
const measurementMode = z.enum(["period_consumption", "meter_reading"]);

export const propertyHeatingReadingSchema = z.object({
  id,
  propertyId: id,
  periodStart: heatingDate,
  periodEnd: heatingDate,
  readingDate: heatingDate.optional(),
  measurementMode: measurementMode.optional(),
  totalCost: heatingCost,
  voluntaryCost: heatingCost.optional(),
  involuntaryCost: heatingCost.optional(),
}).superRefine(({ periodStart, periodEnd, readingDate, measurementMode, totalCost, voluntaryCost, involuntaryCost }, context) => {
  if (periodStart > periodEnd || periodStart.slice(0, 4) !== periodEnd.slice(0, 4)) {
    context.addIssue({ code: "custom", message: "A heating period must be ordered within one calendar year", path: ["periodEnd"] });
  }
  if ((readingDate === undefined) !== (measurementMode === undefined)) {
    context.addIssue({ code: "custom", message: "Heating reading date and measurement type must be provided together", path: ["readingDate"] });
  }
  if (voluntaryCost === undefined && involuntaryCost === undefined) return;
  if (voluntaryCost === undefined || involuntaryCost === undefined) {
    context.addIssue({ code: "custom", message: "Both heating shares are required", path: ["involuntaryCost"] });
  } else if (Math.round(voluntaryCost * 100) + Math.round(involuntaryCost * 100) !== Math.round(totalCost * 100)) {
    context.addIssue({ code: "custom", message: "Heating shares must match the total cost", path: ["involuntaryCost"], params: { splitMismatch: true } });
  }
});

export const propertyHeatingReadingCommandSchema = propertyHeatingReadingSchema.safeExtend({
  readingDate: heatingDate,
  measurementMode,
});

export const propertyWaterReadingSchema = z.object({
  id,
  propertyId: id,
  periodStart: isoDate,
  periodEnd: isoDate,
  readingDate: isoDate,
  measurementMode,
  coldCubicMeters: waterCubicMeters,
  hotCubicMeters: waterCubicMeters,
  totalCost: waterMoney,
  coldCost: waterMoney.optional(),
  hotCost: waterMoney.optional(),
  coldStartsNewCycle: z.boolean().default(false),
  hotStartsNewCycle: z.boolean().default(false),
  notes,
}).superRefine((value, context) => {
  if (value.periodStart > value.periodEnd) {
    context.addIssue({ code: "custom", message: "The water-reading period cannot end before it starts", path: ["periodEnd"] });
  }
  if (value.periodStart.slice(0, 4) !== value.periodEnd.slice(0, 4)) {
    context.addIssue({ code: "custom", message: "A water-reading period must stay within one calendar year", path: ["periodEnd"] });
  }
  const hasColdCost = value.coldCost !== undefined;
  const hasHotCost = value.hotCost !== undefined;
  if (hasColdCost !== hasHotCost) {
    context.addIssue({ code: "custom", message: "Cold and hot water costs must be provided together", path: [hasColdCost ? "hotCost" : "coldCost"] });
  }
  if (value.coldCost !== undefined && value.hotCost !== undefined
    && Math.abs(value.coldCost + value.hotCost - value.totalCost) > 0.01) {
    context.addIssue({ code: "custom", message: "Cold and hot water costs must match the total cost", path: ["hotCost"] });
  }
  if (value.measurementMode === "period_consumption" && (value.coldStartsNewCycle || value.hotStartsNewCycle)) {
    context.addIssue({ code: "custom", message: "A period consumption cannot start a meter cycle", path: ["measurementMode"] });
  }
});

export const investmentSchema = z.object({
  id,
  name: text,
  isin: optionalIsinSchema,
  kind: z.enum(["fund", "stock", "bond", "pension", "savings", "etf", "other"]),
  typeId: id.optional(),
  parentInvestmentId: id.optional(),
  provider: z.string().trim().max(120).default(""),
  currency: z.string().length(3).default("EUR"),
  periodicAmount: money.positive().optional(),
  periodicFrequency: z.enum(["monthly", "yearly"]).optional(),
  periodicNextDueDate: isoDate.optional(),
  periodicCategoryId: id.optional(),
  periodicPaymentMethodId: id.optional(),
  periodicAccountId: id.optional(),
  active: z.boolean(),
  openedAt: isoDate,
  closedAt: isoDate.optional(),
  notes,
}).superRefine((value, context) => {
  if (value.periodicAmount && (!value.periodicFrequency || !value.periodicNextDueDate || !value.periodicCategoryId || !value.periodicPaymentMethodId)) {
    context.addIssue({ code: "custom", message: "A periodic investment needs frequency, due date, category and payment method", path: ["periodicAmount"] });
  }
});

export const investmentEntrySchema = z.object({
  id,
  investmentId: id,
  date: isoDate,
  kind: z.enum(["contribution", "withdrawal", "valuation", "contribution_correction", "withdrawal_correction", "unit_snapshot"]),
  amount: money,
  quantity: investmentQuantitySchema.optional(),
  description: text,
  categoryId: id.optional(),
  paymentMethodId: id.optional(),
  accountId: id.optional(),
  transactionId: id.optional(),
  notes,
}).superRefine((value, context) => {
  const correction = value.kind === "contribution_correction" || value.kind === "withdrawal_correction";
  const snapshot = value.kind === "unit_snapshot";
  if (snapshot && (value.quantity === undefined || value.amount !== 0 || value.categoryId || value.paymentMethodId || value.accountId || value.transactionId)) {
    context.addIssue({ code: "custom", message: "A unit snapshot needs only a non-negative quantity", path: ["quantity"] });
  }
  if (!snapshot && value.quantity !== undefined && (value.kind === "valuation" || correction || value.quantity <= 0)) {
    context.addIssue({ code: "custom", message: "Only contributions and withdrawals can carry a positive unit quantity", path: ["quantity"] });
  }
  if (correction && value.amount <= 0) {
    context.addIssue({ code: "custom", message: "An investment correction must be positive", path: ["amount"] });
  }
  if (correction && (value.categoryId || value.paymentMethodId || value.accountId || value.transactionId)) {
    context.addIssue({ code: "custom", message: "An investment correction cannot carry transaction fields", path: ["transactionId"] });
  }
  if (!correction && !snapshot && value.kind !== "valuation" && (!value.paymentMethodId || !value.categoryId)) {
    context.addIssue({ code: "custom", message: "Category and payment method are required for investment movements", path: ["paymentMethodId"] });
  }
});

export const recurringItemSchema = z.object({
  id,
  name: text,
  kind: z.enum(["subscription", "service", "installment", "investment", "rent", "other"]),
  direction: z.enum(["income", "expense"]).optional(),
  amount: money.positive(),
  frequency: z.enum(["weekly", "monthly", "quarterly", "yearly"]),
  categoryId: id,
  paymentMethodId: id,
  accountId: id.optional(),
  investmentId: id.optional(),
  propertyId: id.optional(),
  vehicleId: id.optional(),
  nextDueDate: isoDate,
  endDate: isoDate.optional(),
  remainingInstallments: z.number().int().nonnegative().max(10_000).optional(),
  shared: z.boolean().optional(),
  sharedPaidBy: z.enum(["owner", "partner"]).optional(),
  sharedOwnerRatio: z.number().finite().min(0).max(1).optional(),
  active: z.boolean(),
  closedAt: isoDate.optional(),
  notes,
}).superRefine((value, context) => {
  if (value.shared && (value.direction === "income" || value.kind === "investment" || value.investmentId)) {
    context.addIssue({ code: "custom", message: "Only recurring expenses can be shared", path: ["shared"] });
  }
});

export const recurringRateChangeSchema = z.object({
  id,
  recurringId: id,
  amount: money.positive(),
  effectiveFrom: isoDate.refine((value) => value.endsWith("-01"), "A recurring rate change must start on the first day of a month"),
});

export const sharedExpenseSchema = z.object({
  id,
  date: isoDate,
  description: text,
  categoryId: id,
  paymentMethodId: id,
  accountId: id.optional(),
  amount: money.positive(),
  ownerShare: money,
  partnerShare: money,
  paidBy: z.enum(["owner", "partner"]),
  settled: z.boolean(),
  transactionId: id.optional(),
  notes,
}).superRefine((value, context) => {
  if (Math.abs(value.ownerShare + value.partnerShare - value.amount) > 0.01) {
    context.addIssue({ code: "custom", message: "The two shares must match the total amount", path: ["partnerShare"] });
  }
});

export const annualSummarySchema = z.object({
  year: z.number().int().min(1900).max(9999),
  income: money,
  expenses: money,
  netCashFlow: signedMoney,
  closingNetWorth: signedMoney,
  liquidBalance: signedMoney,
  propertyValue: money,
  investmentValue: money,
  pensionValue: money,
  monthlyRecurring: money,
  vehicleCosts: money,
});

export const vehicleSchema = z.object({
  id,
  name: text,
  manufacturer: z.string().trim().max(120).default(""),
  model: z.string().trim().max(120).default(""),
  fuelType: z.enum(["petrol", "diesel", "lpg", "methane", "hybrid", "electric", "other"]),
  purchaseDate: isoDate.optional(),
  disposalDate: isoDate.optional(),
  purchasePrice: money.optional(),
  salePrice: money.optional(),
  purchasePaymentMode: z.enum(["cash", "financed"]).optional(),
  purchaseDownPayment: money.optional(),
  purchaseCostRecorded: money.optional(),
  active: z.boolean(),
  notes,
});

export const vehicleEntrySchema = z.object({
  id,
  vehicleId: id,
  date: isoDate,
  kind: z.enum(["fuel", "installment", "tax", "insurance", "tires", "maintenance", "repair", "valuation", "other"]),
  description: text,
  amount: money,
  odometerKm: z.number().finite().nonnegative().max(100_000_000).optional(),
  distanceKm: z.number().finite().nonnegative().max(10_000_000).optional(),
  fuelLiters: z.number().finite().positive().max(1_000_000).optional(),
  fuelUnitPrice: money.optional(),
  fuelType: z.string().trim().max(80).optional(),
  vendor: z.string().trim().max(160).optional(),
  categoryId: id.optional(),
  paymentMethodId: id.optional(),
  accountId: id.optional(),
  transactionId: id.optional(),
  notes,
});

export const propertyAnnualSummarySchema = z.object({
  propertyId: id,
  year: z.number().int().min(1900).max(9999),
  income: money,
  expenses: money,
  closingValue: money,
  electricityKwh: z.number().finite().nonnegative().max(1_000_000_000),
  gasCubicMeters: z.number().finite().nonnegative().max(1_000_000_000),
  waterCubicMeters: z.number().finite().nonnegative().max(1_000_000_000),
  electricityCost: money.default(0),
  gasCost: money.default(0),
  waterCost: money.default(0),
  condominiumColdWaterCubicMeters: waterCubicMeters.default(0),
  condominiumHotWaterCubicMeters: waterCubicMeters.default(0),
  condominiumColdWaterCoverage: z.enum(["none", "partial", "complete"]).default("none"),
  condominiumHotWaterCoverage: z.enum(["none", "partial", "complete"]).default("none"),
  condominiumWaterCost: money.default(0),
  condominiumColdWaterCost: money.optional(),
  condominiumHotWaterCost: money.optional(),
  condominiumClosingReadingDate: isoDate.optional(),
  condominiumColdClosingMeterReading: waterCubicMeters.optional(),
  condominiumHotClosingMeterReading: waterCubicMeters.optional(),
  phoneInternetCost: money.default(0),
  condominiumCost: money.default(0),
});

export const investmentAnnualSummarySchema = z.object({
  investmentId: id,
  year: z.number().int().min(1900).max(9999),
  closingValue: money,
  contributions: money,
  withdrawals: money,
  closingValueObservedAt: isoDate.optional(),
  returnRate: z.number().finite().min(-1_000_000).max(1_000_000).optional(),
  returnMethod: z.enum(["linked_modified_dietz", "original_dietz_estimate"]).optional(),
  returnCoverage: z.enum(["complete", "partial", "estimated"]).optional(),
  returnPartialPeriod: z.boolean().optional(),
}).superRefine((value, context) => {
  const returnFields = [value.returnRate, value.returnMethod, value.returnCoverage, value.returnPartialPeriod];
  if (returnFields.some((field) => field !== undefined) && returnFields.some((field) => field === undefined)) {
    context.addIssue({
      code: "custom",
      message: "A persisted investment return requires rate, method, coverage and partial-period flag",
      path: ["returnRate"],
    });
    return;
  }
  if (value.returnMethod === "linked_modified_dietz" && value.returnCoverage === "estimated") {
    context.addIssue({ code: "custom", message: "A linked Modified Dietz return cannot have estimated coverage", path: ["returnCoverage"] });
  }
  if (value.returnMethod === "original_dietz_estimate" && value.returnCoverage !== "estimated") {
    context.addIssue({ code: "custom", message: "An Original Dietz estimate requires estimated coverage", path: ["returnCoverage"] });
  }
  if (value.returnCoverage === "complete" && value.returnPartialPeriod) {
    context.addIssue({ code: "custom", message: "Complete return coverage cannot describe a partial period", path: ["returnPartialPeriod"] });
  }
  if (value.returnCoverage === "partial" && value.returnPartialPeriod === false) {
    context.addIssue({ code: "custom", message: "Partial return coverage must describe a partial period", path: ["returnPartialPeriod"] });
  }
});

export const vehicleAnnualSummarySchema = z.object({
  vehicleId: id,
  year: z.number().int().min(1900).max(9999),
  totalCosts: money,
  fuelCosts: money,
  installments: money,
  taxes: money,
  insurance: money,
  tires: money,
  maintenance: money,
  repairs: money,
  fuelLiters: z.number().finite().nonnegative().max(1_000_000_000),
  distanceKm: z.number().finite().nonnegative().max(1_000_000_000),
  averageKmPerLiter: z.number().finite().nonnegative().max(1_000_000).optional(),
  closingOdometer: z.number().finite().nonnegative().max(100_000_000).optional(),
});

export const financeDataSchema = z.object({
  meta: z.object({
    schemaVersion: z.literal(FINANCE_SCHEMA_VERSION),
    activeYear: calendarYear,
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  }),
  categories: z.array(categorySchema).max(2_000),
  paymentMethods: z.array(paymentMethodSchema).max(500),
  investmentTypes: z.array(investmentTypeSchema).max(500),
  taxTypes: z.array(taxTypeSchema).max(500),
  accounts: z.array(accountSchema).max(500),
  transactions: z.array(transactionSchema).max(1_000_000),
  properties: z.array(propertySchema).max(10_000),
  propertyEntries: z.array(propertyEntrySchema).max(1_000_000),
  propertyWaterReadings: z.array(propertyWaterReadingSchema).max(1_000_000),
  propertyHeatingReadings: z.array(propertyHeatingReadingSchema).max(1_000_000),
  investments: z.array(investmentSchema).max(100_000),
  investmentEntries: z.array(investmentEntrySchema).max(1_000_000),
  investmentHistoricalEntries: z.array(investmentEntrySchema).max(1_000_000),
  recurringItems: z.array(recurringItemSchema).max(100_000),
  recurringRateChanges: z.array(recurringRateChangeSchema).max(500_000),
  sharedExpenses: z.array(sharedExpenseSchema).max(1_000_000),
  vehicles: z.array(vehicleSchema).max(10_000),
  vehicleEntries: z.array(vehicleEntrySchema).max(1_000_000),
  annualSummaries: z.array(annualSummarySchema).max(500),
  propertyAnnualSummaries: z.array(propertyAnnualSummarySchema).max(100_000),
  investmentAnnualSummaries: z.array(investmentAnnualSummarySchema).max(1_000_000),
  vehicleAnnualSummaries: z.array(vehicleAnnualSummarySchema).max(100_000),
}).superRefine((value, context) => {
  const properties = new Map(value.properties.map((property) => [property.id, property]));
  const heatingReadings = value.propertyHeatingReadings.map((reading, index) => ({ reading, index }))
    .sort((left, right) => left.reading.propertyId.localeCompare(right.reading.propertyId)
      || left.reading.periodStart.localeCompare(right.reading.periodStart));
  let latestEnd = "";
  for (const [position, { reading, index }] of heatingReadings.entries()) {
    if (properties.get(reading.propertyId)?.usage !== "residence") {
      context.addIssue({ code: "custom", message: "A heating reading must reference a residence", path: ["propertyHeatingReadings", index, "propertyId"] });
    }
    if (heatingReadings[position - 1]?.reading.propertyId !== reading.propertyId) latestEnd = "";
    if (reading.periodStart <= latestEnd) {
      context.addIssue({ code: "custom", message: "Heating-reading periods cannot overlap", path: ["propertyHeatingReadings", index, "periodStart"] });
    }
    if (reading.periodEnd > latestEnd) latestEnd = reading.periodEnd;
  }
  const waterReadingsByProperty = new Map<string, Array<{ reading: PropertyWaterReading; index: number }>>();
  for (const [index, reading] of value.propertyWaterReadings.entries()) {
    const property = properties.get(reading.propertyId);
    if (!property) {
      context.addIssue({ code: "custom", message: "A water reading must reference an existing property", path: ["propertyWaterReadings", index, "propertyId"] });
    } else if (property.usage !== "residence") {
      context.addIssue({ code: "custom", message: "Water readings are allowed only for residences", path: ["propertyWaterReadings", index, "propertyId"] });
    }
    const readings = waterReadingsByProperty.get(reading.propertyId) ?? [];
    readings.push({ reading, index });
    waterReadingsByProperty.set(reading.propertyId, readings);
  }
  for (const readings of waterReadingsByProperty.values()) {
    readings.sort((left, right) => left.reading.periodStart.localeCompare(right.reading.periodStart)
      || left.reading.periodEnd.localeCompare(right.reading.periodEnd)
      || left.reading.id.localeCompare(right.reading.id));
    for (let index = 1; index < readings.length; index += 1) {
      const previous = readings[index - 1]!;
      const current = readings[index]!;
      if (current.reading.periodStart <= previous.reading.periodEnd) {
        context.addIssue({ code: "custom", message: "Water-reading periods cannot overlap", path: ["propertyWaterReadings", current.index, "periodStart"] });
      }
    }
    const progressive = readings
      .filter(({ reading }) => reading.measurementMode === "meter_reading")
      .sort((left, right) => left.reading.readingDate.localeCompare(right.reading.readingDate)
        || left.reading.id.localeCompare(right.reading.id));
    for (let index = 1; index < progressive.length; index += 1) {
      const previous = progressive[index - 1]!;
      const current = progressive[index]!;
      if (current.reading.readingDate === previous.reading.readingDate) {
        context.addIssue({ code: "custom", message: "Progressive water readings need distinct dates", path: ["propertyWaterReadings", current.index, "readingDate"] });
      }
      if (!current.reading.coldStartsNewCycle && current.reading.coldCubicMeters < previous.reading.coldCubicMeters) {
        context.addIssue({ code: "custom", message: "A progressive cold-water reading cannot decrease without a new meter cycle", path: ["propertyWaterReadings", current.index, "coldCubicMeters"] });
      }
      if (!current.reading.hotStartsNewCycle && current.reading.hotCubicMeters < previous.reading.hotCubicMeters) {
        context.addIssue({ code: "custom", message: "A progressive hot-water reading cannot decrease without a new meter cycle", path: ["propertyWaterReadings", current.index, "hotCubicMeters"] });
      }
    }
  }
  const recurringIds = new Set(value.recurringItems.map((item) => item.id));
  const effectiveMonths = new Set<string>();
  for (const [index, change] of value.recurringRateChanges.entries()) {
    if (!recurringIds.has(change.recurringId)) {
      context.addIssue({ code: "custom", message: "A recurring rate change must reference an existing recurring item", path: ["recurringRateChanges", index, "recurringId"] });
    }
    const key = `${change.recurringId}:${change.effectiveFrom}`;
    if (effectiveMonths.has(key)) {
      context.addIssue({ code: "custom", message: "A recurring item cannot have overlapping rate changes", path: ["recurringRateChanges", index, "effectiveFrom"] });
    }
    effectiveMonths.add(key);
  }
  const investments = new Set(value.investments.map((item) => item.id));
  const plannedTransactions = new Set(value.transactions.filter((item) => item.planned).map((item) => item.id));
  const entriesByInvestment = new Map<string, Array<{ entry: InvestmentEntry; index: number; collection: "investmentEntries" | "investmentHistoricalEntries" }>>();
  const liveIds = new Set(value.investmentEntries.map((entry) => entry.id));
  const historicalIds = new Set<string>();
  for (const [index, entry] of value.investmentHistoricalEntries.entries()) {
    if (!investments.has(entry.investmentId) || entry.date >= `${value.meta.activeYear}-01-01`
      || entry.transactionId || entry.accountId || entry.kind === "contribution_correction" || entry.kind === "withdrawal_correction"
      || liveIds.has(entry.id) || historicalIds.has(entry.id)) {
      context.addIssue({ code: "custom", message: "Archived investment detail must be unique, historical, and independent of cash postings", path: ["investmentHistoricalEntries", index] });
    }
    historicalIds.add(entry.id);
  }
  for (const collection of ["investmentEntries", "investmentHistoricalEntries"] as const) for (const [index, entry] of value[collection].entries()) {
    if (entry.kind === "unit_snapshot" && !investments.has(entry.investmentId)) {
      context.addIssue({ code: "custom", message: "A unit snapshot needs an investment", path: [collection, index, "investmentId"] });
    }
    if (entry.kind !== "unit_snapshot" && entry.kind !== "contribution" && entry.kind !== "withdrawal") continue;
    if (entry.transactionId && plannedTransactions.has(entry.transactionId)) continue;
    const entries = entriesByInvestment.get(entry.investmentId) ?? [];
    entries.push({ entry, index, collection });
    entriesByInvestment.set(entry.investmentId, entries);
  }
  const unitOpeningIndex = investmentUnitOpeningIndex(value);
  for (const entries of entriesByInvestment.values()) {
    entries.sort((left, right) => left.entry.date.localeCompare(right.entry.date)
      || Number(left.entry.kind === "unit_snapshot") - Number(right.entry.kind === "unit_snapshot")
      || left.entry.id.localeCompare(right.entry.id));
    const inferredOpening = canInferOpeningInvestmentUnits(unitOpeningIndex, entries[0]?.entry);
    if (!inferredOpening && !entries.some(({ entry }) => entry.kind === "unit_snapshot")) continue;
    let quantity: number | undefined = inferredOpening ? 0 : undefined;
    const snapshotDates = new Set<string>();
    let previousDate: string | undefined;
    for (const { entry, index, collection } of entries) {
      if (investmentUnitGapBetween(unitOpeningIndex, entry.investmentId, previousDate, entry.date)) quantity = undefined;
      previousDate = entry.date;
      if (entry.kind !== "unit_snapshot" && unitOpeningIndex.incompleteYears.get(entry.investmentId)?.has(Number(entry.date.slice(0, 4)))) quantity = undefined;
      if (entry.kind === "unit_snapshot") {
        if (snapshotDates.has(entry.date)) context.addIssue({ code: "custom", message: "Duplicate unit snapshot date", path: [collection, index, "date"] });
        snapshotDates.add(entry.date);
        quantity = entry.quantity;
      } else if (quantity !== undefined) {
        quantity = entry.quantity === undefined ? undefined
          : quantity + (entry.kind === "contribution" ? entry.quantity : -entry.quantity);
        if (quantity !== undefined && quantity < -0.000_000_01) {
          context.addIssue({ code: "custom", message: "Unit quantity cannot be negative", path: [collection, index, "quantity"] });
        }
      }
    }
  }
});

export type Category = z.infer<typeof categorySchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type InvestmentType = z.infer<typeof investmentTypeSchema>;
export type TaxType = z.infer<typeof taxTypeSchema>;
export type Account = z.infer<typeof accountSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type Property = z.infer<typeof propertySchema>;
export type PropertyEntry = z.infer<typeof propertyEntrySchema>;
export type PropertyWaterReading = z.infer<typeof propertyWaterReadingSchema>;
export type PropertyHeatingReading = z.infer<typeof propertyHeatingReadingSchema>;
export type Investment = z.infer<typeof investmentSchema>;
export type InvestmentEntry = z.infer<typeof investmentEntrySchema>;
export type RecurringItem = z.infer<typeof recurringItemSchema>;
export type RecurringRateChange = z.infer<typeof recurringRateChangeSchema>;
export type SharedExpense = z.infer<typeof sharedExpenseSchema>;
export type AnnualSummary = z.infer<typeof annualSummarySchema>;
export type Vehicle = z.infer<typeof vehicleSchema>;
export type VehicleEntry = z.infer<typeof vehicleEntrySchema>;
export type PropertyAnnualSummary = z.infer<typeof propertyAnnualSummarySchema>;
export type InvestmentAnnualSummary = z.infer<typeof investmentAnnualSummarySchema>;
export type VehicleAnnualSummary = z.infer<typeof vehicleAnnualSummarySchema>;
export type FinanceData = z.infer<typeof financeDataSchema>;
