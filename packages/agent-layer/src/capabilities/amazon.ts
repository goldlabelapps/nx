import {
  ActionParameter,
  ActionResult,
  AgentAction,
  AgentCapability,
} from '../capability';

/** Supported regional Amazon marketplace codes. */
export type AmazonMarketplace =
  | 'US'
  | 'UK'
  | 'DE'
  | 'JP'
  | 'FR'
  | 'IT'
  | 'ES'
  | 'CA';

export const SUPPORTED_MARKETPLACES: AmazonMarketplace[] = [
  'US',
  'UK',
  'DE',
  'JP',
  'FR',
  'IT',
  'ES',
  'CA',
];

/** Supported settlement currencies. */
export type SettlementCurrency =
  | 'GBP'
  | 'USD'
  | 'EUR'
  | 'JPY'
  | 'CAD';

export const SUPPORTED_CURRENCIES: SettlementCurrency[] = [
  'GBP',
  'USD',
  'EUR',
  'JPY',
  'CAD',
];

/** Standard currency conversion rates relative to USD (baseline benchmark). */
export const DEFAULT_EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  GBP: 0.79,
  EUR: 0.92,
  JPY: 154.5,
  CAD: 1.38,
};

/** Marketplace native currency map. */
export const MARKETPLACE_CURRENCIES: Record<AmazonMarketplace, SettlementCurrency> = {
  US: 'USD',
  UK: 'GBP',
  DE: 'EUR',
  JP: 'JPY',
  FR: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  CA: 'CAD',
};

/** Input payload for Amazon cross-border checkout action. */
export interface AmazonCrossBorderInput {
  asin: string;
  sourceMarketplace: AmazonMarketplace;
  targetCurrency?: SettlementCurrency;
  targetLocale?: string;
  preferredAccountVaultId: string;
  quantity?: number;
}

/** Detailed price breakdown in checkout response. */
export interface LocalizedPriceBreakdown {
  originalAmount: number;
  originalCurrency: SettlementCurrency;
  exchangeRate: number;
  settlementAmount: number;
  settlementCurrency: SettlementCurrency;
  formattedSettlementPrice: string;
}

/** Structured output from Amazon cross-border checkout execution. */
export interface AmazonCheckoutOutput {
  orderId: string;
  asin: string;
  productTitle: string;
  quantity: number;
  marketplace: AmazonMarketplace;
  targetLocale: string;
  pricing: LocalizedPriceBreakdown;
  accountVaultId: string;
  deliveryEstimateDays: number;
  status: 'PENDING_DISPATCH' | 'CONFIRMED' | 'FULFILLED';
  transactionTimestamp: string;
}

/** Product catalog entity for regional lookup. */
export interface AmazonProductCatalogItem {
  asin: string;
  title: string;
  price: number;
  currency: SettlementCurrency;
  inStock: boolean;
  weightGrams?: number;
}

/** Options for customizing the Amazon cross-border capability. */
export interface AmazonCapabilityOptions {
  /** Custom catalog resolver function. */
  catalogResolver?: (
    asin: string,
    marketplace: AmazonMarketplace
  ) => Promise<AmazonProductCatalogItem | null> | AmazonProductCatalogItem | null;
  /** Custom exchange rate provider. */
  exchangeRates?: Record<string, number>;
  /** Order ID generator prefix. */
  orderPrefix?: string;
}

/** Action parameter schema definitions for the Amazon cross-border checkout action. */
export const AMAZON_CHECKOUT_PARAMETERS: ActionParameter[] = [
  {
    name: 'asin',
    type: 'string',
    description: 'Amazon Standard Identification Number (10 alphanumeric characters).',
    required: true,
  },
  {
    name: 'sourceMarketplace',
    type: 'string',
    description: 'Originating regional Amazon marketplace code (e.g. US, UK, DE, JP, FR, IT, ES, CA).',
    required: true,
    enum: SUPPORTED_MARKETPLACES,
  },
  {
    name: 'targetCurrency',
    type: 'string',
    description: 'Target settlement currency for consumer billing (e.g. GBP, USD, EUR, JPY, CAD).',
    required: false,
    defaultValue: 'GBP',
    enum: SUPPORTED_CURRENCIES,
  },
  {
    name: 'targetLocale',
    type: 'string',
    description: 'Target BCP-47 locale tag for notifications and descriptions (e.g. en-GB, en-US, de-DE, ja-JP).',
    required: false,
    defaultValue: 'en-GB',
  },
  {
    name: 'preferredAccountVaultId',
    type: 'string',
    description: 'Secure tokenised identifier referencing stored marketplace credentials in account vault.',
    required: true,
  },
  {
    name: 'quantity',
    type: 'number',
    description: 'Number of units to purchase (defaults to 1).',
    required: false,
    defaultValue: 1,
  },
];

/** Mock regional catalog database for demo and fallback resolution. */
const MOCK_REGIONAL_CATALOG: Record<string, AmazonProductCatalogItem> = {
  B09XYZ1234: {
    asin: 'B09XYZ1234',
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    price: 49800,
    currency: 'JPY',
    inStock: true,
    weightGrams: 250,
  },
  B08N5WRWNW: {
    asin: 'B08N5WRWNW',
    title: 'Apple MacBook Air 13-inch M1 Chip',
    price: 999.0,
    currency: 'USD',
    inStock: true,
    weightGrams: 1290,
  },
  B07PGL2ZSL: {
    asin: 'B07PGL2ZSL',
    title: 'Amazon Echo Dot (4th Gen) Smart Speaker',
    price: 49.99,
    currency: 'GBP',
    inStock: true,
    weightGrams: 328,
  },
};

/** Convert currency based on relative USD rates. */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number> = DEFAULT_EXCHANGE_RATES
): { convertedAmount: number; rate: number } {
  const fromRate = rates[fromCurrency] ?? 1.0;
  const toRate = rates[toCurrency] ?? 1.0;
  // Convert from source to USD, then from USD to target
  const usdAmount = amount / fromRate;
  const convertedAmount = Math.round(usdAmount * toRate * 100) / 100;
  const rate = Math.round((toRate / fromRate) * 10000) / 10000;
  return { convertedAmount, rate };
}

/** Format currency amount according to target locale and currency code. */
export function formatCurrency(
  amount: number,
  currency: string,
  locale = 'en-GB'
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/**
 * Creates the Amazon Cross-Border Checkout AgentCapability instance.
 */
export function createAmazonCrossBorderCapability(
  options: AmazonCapabilityOptions = {}
): AgentCapability {
  const {
    catalogResolver,
    exchangeRates = DEFAULT_EXCHANGE_RATES,
    orderPrefix = 'AMZ-XB',
  } = options;

  const checkoutAction: AgentAction = {
    name: 'amazon_cross_border_checkout',
    description:
      'Executes an autonomous cross-border checkout on Amazon across regional storefronts with automatic currency conversion, locale adaptation, and account vault routing.',
    method: 'POST',
    endpoint: '/api/agent/amazon-checkout',
    tags: ['ecommerce', 'amazon', 'checkout', 'cross-border', 'payments'],
    parameters: AMAZON_CHECKOUT_PARAMETERS,
    handler: async (input: Record<string, unknown>): Promise<ActionResult<AmazonCheckoutOutput>> => {
      const asin = String(input.asin ?? '').trim().toUpperCase();
      const marketplace = (String(input.sourceMarketplace ?? 'US').toUpperCase()) as AmazonMarketplace;
      const targetCurrency = (String(input.targetCurrency ?? 'GBP').toUpperCase()) as SettlementCurrency;
      const targetLocale = String(input.targetLocale ?? 'en-GB');
      const accountVaultId = String(input.preferredAccountVaultId ?? '').trim();
      const quantity = typeof input.quantity === 'number' && input.quantity > 0 ? input.quantity : 1;

      // 1. ASIN format validation
      if (!/^[A-Z0-9]{10}$/.test(asin)) {
        return {
          success: false,
          error: {
            code: 'INVALID_ASIN',
            message: `The provided ASIN '${asin}' is invalid. Amazon ASINs must be exactly 10 alphanumeric characters.`,
          },
        };
      }

      // 2. Marketplace validation
      if (!SUPPORTED_MARKETPLACES.includes(marketplace)) {
        return {
          success: false,
          error: {
            code: 'UNSUPPORTED_MARKETPLACE',
            message: `Marketplace '${marketplace}' is not supported. Supported marketplaces: [${SUPPORTED_MARKETPLACES.join(', ')}].`,
          },
        };
      }

      // 3. Vault ID validation
      if (!accountVaultId) {
        return {
          success: false,
          error: {
            code: 'MISSING_VAULT_ID',
            message: 'A valid preferredAccountVaultId must be supplied to authorize cross-border settlement.',
          },
        };
      }

      // 4. Resolve catalog item
      let catalogItem: AmazonProductCatalogItem | null = null;
      if (catalogResolver) {
        catalogItem = await catalogResolver(asin, marketplace);
      } else {
        catalogItem = MOCK_REGIONAL_CATALOG[asin] ?? {
          asin,
          title: `Product ASIN:${asin} (${marketplace} Regional Catalog)`,
          price: 99.99,
          currency: MARKETPLACE_CURRENCIES[marketplace] ?? 'USD',
          inStock: true,
          weightGrams: 500,
        };
      }

      if (!catalogItem || !catalogItem.inStock) {
        return {
          success: false,
          error: {
            code: 'PRODUCT_UNAVAILABLE',
            message: `Product with ASIN '${asin}' is out of stock or unavailable on marketplace '${marketplace}'.`,
          },
        };
      }

      // 5. Currency conversion & formatting
      const originalAmount = catalogItem.price * quantity;
      const { convertedAmount: settlementAmount, rate } = convertCurrency(
        originalAmount,
        catalogItem.currency,
        targetCurrency,
        exchangeRates
      );
      const formattedSettlementPrice = formatCurrency(settlementAmount, targetCurrency, targetLocale);

      // 6. Generate order confirmation
      const randomSuffix = Math.floor(100000 + Math.random() * 900000);
      const orderId = `${orderPrefix}-${marketplace}-${randomSuffix}`;
      const deliveryEstimateDays = marketplace === 'UK' || marketplace === 'DE' ? 3 : 7;

      const output: AmazonCheckoutOutput = {
        orderId,
        asin,
        productTitle: catalogItem.title,
        quantity,
        marketplace,
        targetLocale,
        pricing: {
          originalAmount,
          originalCurrency: catalogItem.currency,
          exchangeRate: rate,
          settlementAmount,
          settlementCurrency: targetCurrency,
          formattedSettlementPrice,
        },
        accountVaultId,
        deliveryEstimateDays,
        status: 'CONFIRMED',
        transactionTimestamp: new Date().toISOString(),
      };

      return {
        success: true,
        data: output,
        metadata: {
          processor: '@goldlabelapps/agent-layer',
          module: 'AmazonCrossBorderCheckout',
          version: '1.0.0',
        },
      };
    },
  };

  return {
    id: 'amazon.checkout.crossBorder',
    name: 'Amazon Cross-Border Purchasing',
    description:
      'Provides autonomous agents with localized language, currency conversion, and regional account routing to execute Amazon purchases across borders without friction.',
    version: '1.0.0',
    actions: [checkoutAction],
  };
}
