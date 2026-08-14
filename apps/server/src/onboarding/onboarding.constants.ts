import { PaymentMethodType } from '@prisma/client';

export const STORE_ROLE_KEY = {
    OWNER: 'owner',
    MANAGER: 'manager',
    STAFF: 'staff',
} as const;

export const INVITABLE_STORE_ROLE_KEYS = [
    STORE_ROLE_KEY.MANAGER,
    STORE_ROLE_KEY.STAFF,
] as const;

export type InvitableStoreRoleKey =
    (typeof INVITABLE_STORE_ROLE_KEYS)[number];

export const STORE_PERMISSION = {
    ALL: '*',
    CATALOG_READ: 'catalog:read',
    CATALOG_WRITE: 'catalog:write',
    ORDERS_READ: 'orders:read',
    ORDERS_WRITE: 'orders:write',
    STORE_READ: 'store:read',
} as const;

export const STORE_ROLE_DEFINITIONS = [
    {
        key: STORE_ROLE_KEY.MANAGER,
        name: 'Manager',
        permissions: [
            STORE_PERMISSION.CATALOG_READ,
            STORE_PERMISSION.CATALOG_WRITE,
            STORE_PERMISSION.ORDERS_READ,
            STORE_PERMISSION.ORDERS_WRITE,
            STORE_PERMISSION.STORE_READ,
        ],
    },
    {
        key: STORE_ROLE_KEY.STAFF,
        name: 'Staff',
        permissions: [
            STORE_PERMISSION.CATALOG_READ,
            STORE_PERMISSION.ORDERS_READ,
            STORE_PERMISSION.ORDERS_WRITE,
        ],
    },
] as const;

export const ONBOARDING_PRODUCT_SOURCE_KEY = {
    MANUAL_FIRST: 'manual-first-product',
} as const;

export const DEFAULT_STORE_SLUG_BASE = 'store';
export const MAX_PRODUCT_CSV_BYTES = 2_000_000;

export const PAYMENT_METHOD_KEY = {
    CARD_PROVIDER: 'card_provider',
    CASH_ON_DELIVERY: 'cash_on_delivery',
    MANUAL: 'manual',
} as const;

export const PAYMENT_METHOD_KEYS = [
    PAYMENT_METHOD_KEY.CARD_PROVIDER,
    PAYMENT_METHOD_KEY.CASH_ON_DELIVERY,
    PAYMENT_METHOD_KEY.MANUAL,
] as const;

export type PaymentMethodKey = (typeof PAYMENT_METHOD_KEYS)[number];

type PaymentOption = {
    key: PaymentMethodKey;
    name: string;
    type: PaymentMethodType;
    description: string;
};

export const PAYMENT_OPTIONS = [
    {
        key: PAYMENT_METHOD_KEY.CARD_PROVIDER,
        name: 'Card payment provider',
        type: PaymentMethodType.PROVIDER,
        description:
            'Connect a supported card or wallet payment provider account.',
    },
    {
        key: PAYMENT_METHOD_KEY.CASH_ON_DELIVERY,
        name: 'Cash on delivery',
        type: PaymentMethodType.CASH_ON_DELIVERY,
        description: 'Collect payment when an eligible order is delivered.',
    },
    {
        key: PAYMENT_METHOD_KEY.MANUAL,
        name: 'Manual payment',
        type: PaymentMethodType.MANUAL,
        description: 'Record bank transfer or another offline payment method.',
    },
] satisfies PaymentOption[];
