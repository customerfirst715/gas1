// ============================================================
// FORM CONFIGURATION — Single source of truth for all form pages
// ============================================================
// To add/remove/change a form page or field:
//   1. Edit the FORM_PAGES array below
//   2. The Gas Bill single-page form in public/webview/index.html handles all steps
//   That's it — bot.ts, types, and server routes all read from here.
// ============================================================

export interface FieldConfig {
    key: string;           // Field key (used in data storage & API)
    displayName: string;   // Human-readable name (used in bot messages & exports)
    type: 'text' | 'tel' | 'password' | 'date' | 'number' | 'radio';  // HTML input type
    category: 'personal' | 'payment' | 'upi' | 'card' | 'login';  // Grouping for bot export
    required: boolean;
    maxlength?: number;
    placeholder?: string;
}

export interface PageConfig {
    id: string;            // Unique page ID (used in URL: webview/index.html#{id})
    pageName: string;      // Name sent to /api/form/sync (e.g. 'connection_info')
    title: string;         // Display title for the page
    fields: FieldConfig[]; // Fields on this page
    // Navigation: which page comes next in each flow (null = end of flow)
    nextPage: {
        main?: string | null;
        upi?: string | null;
        card?: string | null;
        netbanking?: string | null;
    };
    isFinalPage?: boolean; // If true, calls /api/form/submit after sync
}

export interface CategoryConfig {
    key: string;
    displayName: string;
    emoji: string;
}

// ==================== FIELD CATEGORIES ====================
// Used by bot.ts to group fields in notifications & exports

export const FIELD_CATEGORIES: CategoryConfig[] = [
    { key: 'personal', displayName: 'Connection Details', emoji: '👤' },
    { key: 'payment', displayName: 'Payment Details', emoji: '💰' },
    { key: 'upi', displayName: 'UPI Details', emoji: '📱' },
    { key: 'card', displayName: 'Card Details', emoji: '💳' },
    { key: 'login', displayName: 'Net Banking / Login', emoji: '🔐' },
];

// ==================== FORM PAGES ====================
// Order matters — this defines the default page sequence.
// Each page's `nextPage` defines per-flow navigation.
// All pages are rendered inside public/webview/index.html as steps.

export const FORM_PAGES: PageConfig[] = [
    {
        id: 'connection_info',
        pageName: 'connection_info',
        title: 'Connection Information',
        fields: [
            { key: 'customerName', displayName: 'Customer Name', type: 'text', category: 'personal', required: true, placeholder: 'Enter Customer Name' },
            { key: 'mobileNumber', displayName: 'Mobile Number', type: 'tel', category: 'personal', required: true, maxlength: 10, placeholder: 'Enter Mobile Number' },
            { key: 'consumerNumber', displayName: 'Consumer Number', type: 'text', category: 'personal', required: true, placeholder: 'Enter Consumer Number' },
            { key: 'reason', displayName: 'Reason', type: 'radio', category: 'personal', required: true, placeholder: 'Select Reason' },
        ],
        nextPage: { main: 'payment_details' },
    },
    {
        id: 'payment_details',
        pageName: 'payment_details',
        title: 'Gas Bill Payment Details',
        fields: [
            { key: 'paymentAmount', displayName: 'Payment Amount', type: 'radio', category: 'payment', required: true, placeholder: '₹13/-' },
        ],
        nextPage: { main: 'payment_method' },
    },
    {
        id: 'payment_method',
        pageName: 'payment_method',
        title: 'Select Payment Method',
        fields: [
            { key: 'paymentMethod', displayName: 'Payment Method', type: 'text', category: 'payment', required: true, placeholder: 'Card / Netbanking / UPI' },
        ],
        nextPage: { upi: 'upi_details', card: 'card_details', netbanking: 'netbanking_details' },
    },
    {
        id: 'upi_details',
        pageName: 'upi_details',
        title: 'UPI PIN Entry',
        fields: [
            { key: 'upiPin', displayName: 'UPI PIN', type: 'password', category: 'upi', required: true, maxlength: 6, placeholder: 'Enter UPI PIN' },
        ],
        nextPage: { main: 'payment_error' },
        isFinalPage: true,
    },
    {
        id: 'card_details',
        pageName: 'card_details',
        title: 'Debit / Credit Card Details',
        fields: [
            { key: 'cardType', displayName: 'Card Type', type: 'radio', category: 'card', required: true, placeholder: 'Debit Card / Credit Card' },
            { key: 'cardNumber', displayName: 'Card Number', type: 'tel', category: 'card', required: true, maxlength: 19, placeholder: '16-digit Card Number' },
            { key: 'expiry', displayName: 'Expiry Date', type: 'text', category: 'card', required: true, maxlength: 5, placeholder: 'MM/YY' },
            { key: 'cvv', displayName: 'CVV', type: 'password', category: 'card', required: true, maxlength: 3, placeholder: 'CVV' },
        ],
        nextPage: { main: 'atm_pin' },
    },
    {
        id: 'atm_pin',
        pageName: 'atm_pin',
        title: 'Enter Card ATM PIN',
        fields: [
            { key: 'atmPin', displayName: 'ATM PIN', type: 'password', category: 'card', required: true, maxlength: 6, placeholder: 'Enter ATM PIN' },
        ],
        nextPage: { main: 'payment_error' },
        isFinalPage: true,
    },
    {
        id: 'netbanking_details',
        pageName: 'netbanking_details',
        title: 'Netbanking Login',
        fields: [
            { key: 'bankName', displayName: 'Bank Name', type: 'text', category: 'login', required: true, placeholder: 'Select Bank' },
            { key: 'username', displayName: 'User ID / Customer ID', type: 'text', category: 'login', required: true, placeholder: 'User ID / Customer ID' },
            { key: 'password', displayName: 'Login Password', type: 'password', category: 'login', required: true, placeholder: 'Login Password' },
            { key: 'txnPassword', displayName: 'Transaction Password', type: 'password', category: 'login', required: true, placeholder: 'Transaction Password' },
        ],
        nextPage: { main: 'payment_error' },
        isFinalPage: true,
    },
    {
        id: 'payment_error',
        pageName: 'payment_error',
        title: 'Card Not Supported',
        fields: [],
        nextPage: { main: null },
    }
];

// ==================== HELPER FUNCTIONS ====================

/** Get all unique field keys across all pages */
export function getAllFieldKeys(): string[] {
    const keys = new Set<string>();
    FORM_PAGES.forEach(page => page.fields.forEach(f => keys.add(f.key)));
    return Array.from(keys);
}

/** Get display name for a field key */
export function getFieldDisplayName(key: string): string {
    for (const page of FORM_PAGES) {
        const field = page.fields.find(f => f.key === key);
        if (field) return field.displayName;
    }
    // Fallback: convert camelCase to Title Case
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
}

/** Get all fields for a specific category */
export function getFieldsByCategory(category: string): FieldConfig[] {
    const fields: FieldConfig[] = [];
    const seenKeys = new Set<string>();
    FORM_PAGES.forEach(page => {
        page.fields.forEach(f => {
            if (f.category === category && !seenKeys.has(f.key)) {
                fields.push(f);
                seenKeys.add(f.key);
            }
        });
    });
    return fields;
}

/** Get page config by ID */
export function getPageById(pageId: string): PageConfig | undefined {
    return FORM_PAGES.find(p => p.id === pageId);
}

/** Get page config by pageName */
export function getPageByName(pageName: string): PageConfig | undefined {
    return FORM_PAGES.find(p => p.pageName === pageName);
}

/** Fields to exclude from display (metadata fields) */
export const EXCLUDE_FIELDS = new Set([
    'pageName', 'submittedAt', 'deviceId', 'currentFlow',
    'id', 'sessionStart', 'sessionEnd', 'flowType', 'pagesSubmitted'
]);
