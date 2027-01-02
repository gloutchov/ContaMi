import { FINANCE_SCHEMA_VERSION, type FinanceData } from "../../domain/models";

export interface WorkbookTableDefinition {
  key: Exclude<keyof FinanceData, "meta">;
  sheet: string;
  columns: string[];
  dateColumns?: string[];
}

export const WORKBOOK_TABLES_V3: WorkbookTableDefinition[] = [
  { key: "categories", sheet: "Categories", columns: ["id", "nameIt", "nameEn", "kind", "active"] },
  { key: "paymentMethods", sheet: "Payment Methods", columns: ["id", "name", "kind", "active"] },
  { key: "investmentTypes", sheet: "Investment Types", columns: ["id", "nameIt", "nameEn", "code", "active"] },
  { key: "accounts", sheet: "Accounts", columns: ["id", "name", "kind", "currency", "openingBalance", "active", "openedAt", "closedAt", "notes"], dateColumns: ["openedAt", "closedAt"] },
  { key: "transactions", sheet: "Transactions", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "accountId", "kind", "amount", "currency", "recurringId", "propertyId", "propertyEntryId", "investmentId", "investmentEntryId", "vehicleId", "vehicleEntryId", "sharedExpenseId", "planned", "shared", "sharedPaidBy", "sharedSettled", "notes", "createdAt", "updatedAt", "cashFlowDirection"], dateColumns: ["date"] },
  { key: "properties", sheet: "Properties", columns: ["id", "name", "kind", "usage", "address", "areaSqm", "ownershipShare", "cadastralValue", "expectedMonthlyRent", "rentDueDay", "purchaseDate", "purchasePrice", "active", "closedAt", "notes"], dateColumns: ["purchaseDate", "closedAt"] },
  { key: "propertyEntries", sheet: "Property Entries", columns: ["id", "propertyId", "date", "kind", "category", "categoryId", "description", "amount", "quantity", "unit", "paymentMethodId", "transactionId", "isCommonExpense", "notes", "detailKind", "valuePerSqm", "electricityKwhF1", "electricityKwhF2", "electricityKwhF3", "electricityKwhF23", "taxInstallment"], dateColumns: ["date"] },
  { key: "investments", sheet: "Investments", columns: ["id", "name", "kind", "typeId", "parentInvestmentId", "provider", "currency", "periodicAmount", "periodicFrequency", "periodicNextDueDate", "periodicCategoryId", "periodicPaymentMethodId", "active", "openedAt", "closedAt", "notes"], dateColumns: ["periodicNextDueDate", "openedAt", "closedAt"] },
  { key: "investmentEntries", sheet: "Investment Entries", columns: ["id", "investmentId", "date", "kind", "amount", "description", "categoryId", "paymentMethodId", "transactionId", "notes"], dateColumns: ["date"] },
  { key: "recurringItems", sheet: "Recurring Items", columns: ["id", "name", "kind", "direction", "amount", "frequency", "categoryId", "paymentMethodId", "investmentId", "propertyId", "vehicleId", "nextDueDate", "endDate", "remainingInstallments", "active", "closedAt", "notes"], dateColumns: ["nextDueDate", "endDate", "closedAt"] },
  { key: "sharedExpenses", sheet: "Shared Expenses", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "amount", "ownerShare", "partnerShare", "paidBy", "settled", "transactionId", "notes"], dateColumns: ["date"] },
  { key: "vehicles", sheet: "Vehicles", columns: ["id", "name", "manufacturer", "model", "fuelType", "purchaseDate", "disposalDate", "purchasePrice", "salePrice", "active", "notes"], dateColumns: ["purchaseDate", "disposalDate"] },
  { key: "vehicleEntries", sheet: "Vehicle Entries", columns: ["id", "vehicleId", "date", "kind", "description", "amount", "odometerKm", "distanceKm", "fuelLiters", "fuelUnitPrice", "fuelType", "vendor", "categoryId", "paymentMethodId", "transactionId", "notes"], dateColumns: ["date"] },
  { key: "annualSummaries", sheet: "Annual Summaries", columns: ["year", "income", "expenses", "netCashFlow", "closingNetWorth", "liquidBalance", "propertyValue", "investmentValue", "pensionValue", "monthlyRecurring", "vehicleCosts"] },
  { key: "propertyAnnualSummaries", sheet: "Property History", columns: ["propertyId", "year", "income", "expenses", "closingValue", "electricityKwh", "gasCubicMeters", "waterCubicMeters", "electricityCost", "gasCost", "waterCost"] },
  { key: "investmentAnnualSummaries", sheet: "Investment History", columns: ["investmentId", "year", "closingValue", "contributions", "withdrawals"] },
  { key: "vehicleAnnualSummaries", sheet: "Vehicle History", columns: ["vehicleId", "year", "totalCosts", "fuelCosts", "installments", "taxes", "insurance", "tires", "maintenance", "repairs", "fuelLiters", "distanceKm", "averageKmPerLiter", "closingOdometer"] },
];

export const WORKBOOK_TABLES_V4: WorkbookTableDefinition[] = WORKBOOK_TABLES_V3.flatMap((definition) => {
  const current = definition.key === "propertyEntries"
    ? {
        ...definition,
        columns: ["id", "propertyId", "date", "kind", "category", "categoryId", "description", "amount", "quantity", "unit", "paymentMethodId", "transactionId", "isCommonExpense", "notes", "detailKind", "taxTypeId", "taxInstallmentNumber", "valuePerSqm", "electricityKwhF1", "electricityKwhF2", "electricityKwhF3", "electricityKwhF23"],
      }
    : definition;
  return definition.key === "investmentTypes"
    ? [current, { key: "taxTypes", sheet: "Tax Types", columns: ["id", "name", "appliesTo", "installments", "active"] }]
    : [current];
});

export const WORKBOOK_TABLES_V5: WorkbookTableDefinition[] = WORKBOOK_TABLES_V4.map((definition) => definition.key === "propertyAnnualSummaries"
  ? {
      ...definition,
      columns: [...definition.columns, "phoneInternetCost", "condominiumCost"],
    }
  : definition);

export const WORKBOOK_TABLES_V6: WorkbookTableDefinition[] = WORKBOOK_TABLES_V5.map((definition) => {
  if (definition.key === "investments") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "periodicPaymentMethodId"
        ? [column, "periodicAccountId"]
        : [column]),
    };
  }
  if (definition.key === "investmentEntries" || definition.key === "recurringItems") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "paymentMethodId"
        ? [column, "accountId"]
        : [column]),
    };
  }
  return definition;
});

export const WORKBOOK_TABLES_V7: WorkbookTableDefinition[] = WORKBOOK_TABLES_V6.map((definition) => {
  if (definition.key === "accounts") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "kind"
        ? [column, "defaultFundingAccountId"]
        : [column]),
    };
  }
  if (definition.key === "transactions") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "accountId"
        ? [column, "destinationAccountId"]
        : [column]),
    };
  }
  if (definition.key === "propertyEntries" || definition.key === "sharedExpenses" || definition.key === "vehicleEntries") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "paymentMethodId"
        ? [column, "accountId"]
        : [column]),
    };
  }
  return definition;
});

export const WORKBOOK_TABLES_V8: WorkbookTableDefinition[] = WORKBOOK_TABLES_V7.map((definition) => {
  if (definition.key === "transactions" || definition.key === "propertyEntries") {
    return {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "date" ? [column, "dueDate"] : [column]),
      dateColumns: [...(definition.dateColumns ?? []), "dueDate"],
    };
  }
  return definition;
});

export const WORKBOOK_TABLES_V9: WorkbookTableDefinition[] = [
  ...WORKBOOK_TABLES_V8,
  {
    key: "recurringRateChanges",
    sheet: "Recurring Rate Changes",
    columns: ["id", "recurringId", "amount", "effectiveFrom"],
    dateColumns: ["effectiveFrom"],
  },
];

export const WORKBOOK_TABLES_V10: WorkbookTableDefinition[] = WORKBOOK_TABLES_V9;

export const WORKBOOK_TABLES_V11: WorkbookTableDefinition[] = WORKBOOK_TABLES_V10.map((definition) => definition.key === "investmentAnnualSummaries"
  ? {
      ...definition,
      columns: [...definition.columns, "closingValueObservedAt", "returnRate", "returnMethod", "returnCoverage", "returnPartialPeriod"],
      dateColumns: [...(definition.dateColumns ?? []), "closingValueObservedAt"],
  }
  : definition);

export const WORKBOOK_TABLES_V12: WorkbookTableDefinition[] = WORKBOOK_TABLES_V11.map((definition) => definition.key === "investments"
  ? {
      ...definition,
      columns: definition.columns.flatMap((column) => column === "name" ? [column, "isin"] : [column]),
    }
  : definition);

export const WORKBOOK_TABLES_V13: WorkbookTableDefinition[] = WORKBOOK_TABLES_V12.map((definition) => definition.key === "investmentEntries"
  ? { ...definition, columns: definition.columns.flatMap((column) => column === "amount" ? [column, "quantity"] : [column]) }
  : definition);

const WORKBOOK_TABLES_WITH_WATER_READINGS: WorkbookTableDefinition[] = WORKBOOK_TABLES_V13.flatMap((definition) => definition.key === "propertyEntries"
  ? [
      definition,
      {
        key: "propertyWaterReadings",
        sheet: "Property Water Readings",
        columns: [
          "id", "propertyId", "periodStart", "periodEnd", "readingDate", "measurementMode",
          "coldCubicMeters", "hotCubicMeters", "totalCost", "coldCost", "hotCost",
          "coldStartsNewCycle", "hotStartsNewCycle", "notes",
        ],
        dateColumns: ["periodStart", "periodEnd", "readingDate"],
      },
    ]
  : [definition]);

export const WORKBOOK_TABLES_V14: WorkbookTableDefinition[] = WORKBOOK_TABLES_WITH_WATER_READINGS.map((definition) => definition.key === "propertyAnnualSummaries"
  ? {
      ...definition,
      columns: [
        ...definition.columns,
        "condominiumColdWaterCubicMeters", "condominiumHotWaterCubicMeters",
        "condominiumColdWaterCoverage", "condominiumHotWaterCoverage",
        "condominiumWaterCost", "condominiumColdWaterCost", "condominiumHotWaterCost",
        "condominiumClosingReadingDate", "condominiumColdClosingMeterReading", "condominiumHotClosingMeterReading",
      ],
      dateColumns: [...(definition.dateColumns ?? []), "condominiumClosingReadingDate"],
    }
  : definition);

export const WORKBOOK_TABLES_V2: WorkbookTableDefinition[] = [
  { key: "categories", sheet: "Categories", columns: ["id", "nameIt", "nameEn", "kind", "active"] },
  { key: "paymentMethods", sheet: "Payment Methods", columns: ["id", "name", "kind", "active"] },
  { key: "investmentTypes", sheet: "Investment Types", columns: ["id", "nameIt", "nameEn", "code", "active"] },
  { key: "accounts", sheet: "Accounts", columns: ["id", "name", "kind", "currency", "openingBalance", "active", "openedAt", "closedAt", "notes"], dateColumns: ["openedAt", "closedAt"] },
  { key: "transactions", sheet: "Transactions", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "accountId", "kind", "amount", "currency", "recurringId", "propertyId", "propertyEntryId", "investmentId", "investmentEntryId", "sharedExpenseId", "planned", "shared", "sharedPaidBy", "sharedSettled", "notes", "createdAt", "updatedAt"], dateColumns: ["date"] },
  { key: "properties", sheet: "Properties", columns: ["id", "name", "kind", "usage", "address", "areaSqm", "ownershipShare", "cadastralValue", "expectedMonthlyRent", "rentDueDay", "purchaseDate", "purchasePrice", "active", "closedAt", "notes"], dateColumns: ["purchaseDate", "closedAt"] },
  { key: "propertyEntries", sheet: "Property Entries", columns: ["id", "propertyId", "date", "kind", "category", "categoryId", "description", "amount", "quantity", "unit", "paymentMethodId", "transactionId", "isCommonExpense", "notes"], dateColumns: ["date"] },
  { key: "investments", sheet: "Investments", columns: ["id", "name", "kind", "typeId", "parentInvestmentId", "provider", "currency", "periodicAmount", "periodicFrequency", "periodicNextDueDate", "periodicCategoryId", "periodicPaymentMethodId", "active", "openedAt", "closedAt", "notes"], dateColumns: ["periodicNextDueDate", "openedAt", "closedAt"] },
  { key: "investmentEntries", sheet: "Investment Entries", columns: ["id", "investmentId", "date", "kind", "amount", "description", "categoryId", "paymentMethodId", "transactionId", "notes"], dateColumns: ["date"] },
  { key: "recurringItems", sheet: "Recurring Items", columns: ["id", "name", "kind", "direction", "amount", "frequency", "categoryId", "paymentMethodId", "investmentId", "propertyId", "nextDueDate", "endDate", "remainingInstallments", "active", "closedAt", "notes"], dateColumns: ["nextDueDate", "endDate", "closedAt"] },
  { key: "sharedExpenses", sheet: "Shared Expenses", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "amount", "ownerShare", "partnerShare", "paidBy", "settled", "transactionId", "notes"], dateColumns: ["date"] },
  { key: "annualSummaries", sheet: "Annual Summaries", columns: ["year", "income", "expenses", "netCashFlow", "closingNetWorth", "liquidBalance", "propertyValue", "investmentValue", "monthlyRecurring"] },
];

export const WORKBOOK_TABLES_V1: WorkbookTableDefinition[] = [
  { key: "categories", sheet: "Categories", columns: ["id", "nameIt", "nameEn", "kind", "active"] },
  { key: "paymentMethods", sheet: "Payment Methods", columns: ["id", "name", "kind", "active"] },
  { key: "accounts", sheet: "Accounts", columns: ["id", "name", "kind", "currency", "openingBalance", "active", "openedAt", "closedAt", "notes"], dateColumns: ["openedAt", "closedAt"] },
  { key: "transactions", sheet: "Transactions", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "accountId", "kind", "amount", "currency", "recurringId", "notes", "createdAt", "updatedAt"], dateColumns: ["date"] },
  { key: "properties", sheet: "Properties", columns: ["id", "name", "kind", "ownershipShare", "purchaseDate", "purchasePrice", "active", "closedAt", "notes"], dateColumns: ["purchaseDate", "closedAt"] },
  { key: "propertyEntries", sheet: "Property Entries", columns: ["id", "propertyId", "date", "kind", "category", "description", "amount", "quantity", "unit", "paymentMethodId", "notes"], dateColumns: ["date"] },
  { key: "investments", sheet: "Investments", columns: ["id", "name", "kind", "provider", "currency", "active", "openedAt", "closedAt", "notes"], dateColumns: ["openedAt", "closedAt"] },
  { key: "investmentEntries", sheet: "Investment Entries", columns: ["id", "investmentId", "date", "kind", "amount", "description", "paymentMethodId", "notes"], dateColumns: ["date"] },
  { key: "recurringItems", sheet: "Recurring Items", columns: ["id", "name", "kind", "amount", "frequency", "categoryId", "paymentMethodId", "nextDueDate", "endDate", "remainingInstallments", "active", "closedAt", "notes"], dateColumns: ["nextDueDate", "endDate", "closedAt"] },
  { key: "sharedExpenses", sheet: "Shared Expenses", columns: ["id", "date", "description", "categoryId", "paymentMethodId", "amount", "ownerShare", "partnerShare", "paidBy", "settled", "notes"], dateColumns: ["date"] },
  { key: "annualSummaries", sheet: "Annual Summaries", columns: ["year", "income", "expenses", "netCashFlow", "closingNetWorth"] },
];

export const WORKBOOK_TABLES_V15: WorkbookTableDefinition[] = WORKBOOK_TABLES_V14.map((definition) => definition.key === "vehicles"
  ? { ...definition, columns: [...definition.columns, "purchasePaymentMode", "purchaseDownPayment", "purchaseCostRecorded"] }
  : definition);

export const WORKBOOK_TABLES_V16: WorkbookTableDefinition[] = WORKBOOK_TABLES_V15.map((definition) => definition.key === "recurringItems"
  ? { ...definition, columns: [...definition.columns, "shared", "sharedPaidBy", "sharedOwnerRatio"] }
  : definition);

const WORKBOOK_TABLES_V17: WorkbookTableDefinition[] = WORKBOOK_TABLES_V16.flatMap((definition) => definition.key === "propertyWaterReadings"
  ? [definition, {
      key: "propertyHeatingReadings",
      sheet: "Property Heating Readings",
      columns: ["id", "propertyId", "year", "totalCost", "voluntaryCost", "involuntaryCost"],
    }]
  : [definition]);

export const WORKBOOK_TABLES_V18: WorkbookTableDefinition[] = WORKBOOK_TABLES_V17.map((definition) => definition.key === "propertyHeatingReadings"
  ? {
      ...definition,
      columns: ["id", "propertyId", "periodStart", "periodEnd", "readingDate", "measurementMode", "totalCost", "involuntaryCost", "voluntaryCost"],
      dateColumns: ["periodStart", "periodEnd", "readingDate"],
    }
  : definition);

export const WORKBOOK_TABLES: WorkbookTableDefinition[] = WORKBOOK_TABLES_V18.flatMap((definition) => definition.key === "investmentEntries"
  ? [definition, {
      key: "investmentHistoricalEntries", sheet: "Investment Detail History",
      columns: definition.columns.filter((column) => column !== "accountId" && column !== "transactionId"),
      dateColumns: definition.dateColumns,
    }]
  : [definition]);

export const WORKBOOK_SCHEMA_VERSION = FINANCE_SCHEMA_VERSION;

const LEGACY_WORKBOOK_TABLES: Array<WorkbookTableDefinition[] | undefined> = [
  undefined,
  WORKBOOK_TABLES_V1, WORKBOOK_TABLES_V2, WORKBOOK_TABLES_V3, WORKBOOK_TABLES_V4,
  WORKBOOK_TABLES_V5, WORKBOOK_TABLES_V6, WORKBOOK_TABLES_V7, WORKBOOK_TABLES_V8,
  WORKBOOK_TABLES_V9, WORKBOOK_TABLES_V10, WORKBOOK_TABLES_V11, WORKBOOK_TABLES_V12,
  WORKBOOK_TABLES_V13, WORKBOOK_TABLES_V14, WORKBOOK_TABLES_V15, WORKBOOK_TABLES_V16,
  WORKBOOK_TABLES_V17, WORKBOOK_TABLES_V18,
];

export function workbookTablesForVersion(version: number): WorkbookTableDefinition[] | undefined {
  return version === WORKBOOK_SCHEMA_VERSION ? WORKBOOK_TABLES : LEGACY_WORKBOOK_TABLES[version];
}
