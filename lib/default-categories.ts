import type { EntityType, TransactionKind } from "@/lib/types";

export interface DefaultCategory {
  category: string;
  subcategories: string[];
}

export const DEFAULT_CATEGORIES: Record<EntityType, Record<TransactionKind, DefaultCategory[]>> = {
  phc: {
    income: [
      { category: "Sales", subcategories: ["Hearing Aid Repairs", "Hearing Aids", "Sales - Other"] },
      { category: "Refunds", subcategories: [] },
    ],
    cogs: [
      { category: "Cost of Goods Sold", subcategories: ["Hearing Aid Repairs", "Hearing Aids", "Cost of Goods Sold - Other"] },
    ],
    expense: [
      { category: "Charitable Donation", subcategories: [] },
      { category: "Bank Fees", subcategories: [] },
      { category: "HSA Account", subcategories: [] },
      { category: "Credit Card Machine Merchant Fees", subcategories: [] },
      { category: "Taxes Paid", subcategories: [] },
      { category: "Advertising and Promotion", subcategories: [] },
      { category: "Personal Non-Business", subcategories: [] },
      { category: "Automobile Expense", subcategories: [] },
      { category: "Business Loan Interest", subcategories: [] },
      { category: "Business Licenses and Permits", subcategories: [] },
      { category: "Computer and Internet Expenses", subcategories: [] },
      { category: "Dues and Subscriptions", subcategories: [] },
      { category: "Insurance Expense", subcategories: [] },
      { category: "Meals and Entertainment", subcategories: [] },
      { category: "Medical Records and Supplies", subcategories: [] },
      { category: "Office Supplies", subcategories: [] },
      { category: "Payroll Expenses", subcategories: ["Payroll", "Bev's Wages"] },
      { category: "Professional Fees", subcategories: [] },
      { category: "Rent Expense", subcategories: [] },
      { category: "Repairs and Maintenance", subcategories: [] },
      { category: "Telephone Expense", subcategories: [] },
      { category: "Travel Expense", subcategories: [] },
      { category: "Utilities", subcategories: [] },
      { category: "Other Expense", subcategories: ["Insurer Receivables", "Miscellaneous", "Ask My Accountant"] },
    ],
  },
  pfi: {
    income: [
      { category: "Net Salary", subcategories: [] },
    ],
    cogs: [],
    expense: [
      { category: "Auto & Transport", subcategories: ["Gas & Fuel", "Utilities"] },
      { category: "Credit Card Payment", subcategories: [] },
      { category: "Continuing Education", subcategories: [] },
      { category: "Bank Fee", subcategories: [] },
      { category: "Financial Advisor", subcategories: [] },
      { category: "Business Insurance", subcategories: [] },
      { category: "Bank Fees", subcategories: [] },
      { category: "Dues and Professional Fees", subcategories: [] },
      { category: "Office Insurance/Workers Comp", subcategories: [] },
      { category: "Office Rent", subcategories: [] },
      { category: "Office Services", subcategories: [] },
      { category: "Loan State Farm", subcategories: [] },
      { category: "Marketing", subcategories: [] },
      { category: "Payroll", subcategories: [] },
      { category: "Payroll Fees", subcategories: [] },
      { category: "Professional Fees & Dues", subcategories: [] },
      { category: "Telecom", subcategories: [] },
      { category: "Payroll Tax Expense", subcategories: [] },
      { category: "Interest Expense", subcategories: [] },
      { category: "Medical/Pharmacy", subcategories: ["Health Insurance"] },
      { category: "Travel", subcategories: [] },
    ],
  },
  personal: {
    income: [
      { category: "Interest Inc", subcategories: [] },
      { category: "Net Salary - Bev", subcategories: [] },
      { category: "Net Salary Phil", subcategories: [] },
    ],
    cogs: [],
    expense: [
      { category: "Auto & Transport", subcategories: ["Gas & Fuel"] },
      { category: "Bills & Utilities", subcategories: ["Credit Card Payment"] },
      { category: "Education", subcategories: ["Student Loan", "Tuition"] },
      { category: "Fees & Charges", subcategories: ["Bank Fee"] },
      { category: "Financial", subcategories: ["Financial Advisor"] },
      { category: "Home", subcategories: ["HOA Dues"] },
      { category: "Interest Expense", subcategories: [] },
      { category: "Medical/Pharmacy", subcategories: ["Health Insurance"] },
      { category: "Shopping", subcategories: [] },
      { category: "Travel", subcategories: [] },
    ],
  },
};
