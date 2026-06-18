import type { CategoryRule, TransactionKind } from "@/lib/types";

export const DEFAULT_CATEGORY_RULES: CategoryRule[] = [
  { id: "default-1",  type: "expense", category: "Food & Dining",  pattern: "restaurant|cafe|coffee|pizza|mcdonald|starbucks|chipotle|doordash|uber eats|grubhub|panera|subway|chick.fil|taco bell|burger king|wendy|olive garden|applebee|denny|ihop|waffle house|five guys|in.n.out|shake shack|panda express|noodles", enabled: true },
  { id: "default-2",  type: "expense", category: "Food & Dining",  pattern: "grocery|safeway|kroger|whole foods|trader joe|aldi|publix|heb |food lion|smart & final|vons|ralphs|sprouts|costco food|walmart grocery|target grocery", enabled: true },
  { id: "default-3",  type: "expense", category: "Entertainment",  pattern: "netflix|hulu|spotify|disney\\+|hbo|apple tv|peacock|paramount\\+|youtube premium|sling |fubo|crunchyroll|amazon prime", enabled: true },
  { id: "default-4",  type: "expense", category: "Shopping",       pattern: "amazon(?! web services)(?! aws)|walmart(?! grocery)|target(?! grocery)|costco|best buy|home depot|lowes|tj maxx|marshalls|nordstrom|macy|gap |old navy|h&m|zara|wayfair|ikea|ebay", enabled: true },
  { id: "default-5",  type: "expense", category: "Transportation", pattern: "\\buber(?! eats)\\b|lyft|shell |chevron|bp (?!harris|biden)|exxon|mobil|marathon|sunoco|speedway|citgo|arco |kwik|circle k|gas station|pilot flying|loves travel", enabled: true },
  { id: "default-6",  type: "expense", category: "Utilities",      pattern: "at&t|verizon|t-mobile|comcast|xfinity|spectrum |cox |centurylink|frontier comm|pg&e|southern cal edison|con edison|duke energy|dominion energy|internet service", enabled: true },
  { id: "default-7",  type: "expense", category: "Healthcare",     pattern: "cvs |walgreen|rite aid |pharmacy|urgent care|planet fitness|24 hour fitness|la fitness|ymca|equinox|anytime fitness|crunch fitness|orange theory", enabled: true },
  { id: "default-8",  type: "expense", category: "Housing",        pattern: "rent |mortgage|landlord|apartment|hoa |homeowners assoc", enabled: true },
  { id: "default-9",  type: "expense", category: "Insurance",      pattern: "state farm|allstate|geico |progressive |liberty mutual|usaa insurance|travelers insurance|farmers insurance", enabled: true },
  { id: "default-10", type: "income",  category: "Salary",         pattern: "payroll|salary|direct dep|employer|paychex|adp |intuit pay", enabled: true },
  { id: "default-11", type: "income",  category: "Freelance",      pattern: "freelance|consulting|invoice|upwork|fiverr", enabled: true },
  { id: "default-12", type: "income",  category: "Investment",     pattern: "dividend|interest|fidelity|vanguard|schwab|robinhood|coinbase|investment", enabled: true },
  { id: "default-13", type: "income",  category: "Bonus",          pattern: "bonus", enabled: true },
];

export function matchCategoryRule(
  description: string,
  type: TransactionKind,
  rules: CategoryRule[]
): { category: string; subcategory?: string } | null {
  for (const rule of rules) {
    if (!rule.enabled || rule.type !== type) continue;
    try {
      if (new RegExp(rule.pattern, "i").test(description)) {
        return { category: rule.category, subcategory: rule.subcategory };
      }
    } catch {
      // invalid user-entered regex; skip it
    }
  }
  return null;
}
