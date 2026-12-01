// Device connected to the server
export interface Device {
    id: string;
    name: string;
    phoneNumber: string;
    status: 'online' | 'offline';
    // Immutable first-registration time (stable device numbering).
    firstSeen?: string;
    lastSeen: string;
    socketId?: string;
    simCards?: SimInfo[];
    lastDisconnectReason?: string;
    lastDisconnectAt?: string;
    lastHeartbeatAt?: string;
}

// SIM card information for dual SIM devices
export interface SimInfo {
    slotIndex: number;
    subscriptionId: number;
    carrierName: string;
    displayName: string;
    phoneNumber: string;
    countryIso: string;
}

// SMS message from device
export interface SMS {
    id: string;
    sender: string;
    receiver: string;
    message: string;
    timestamp: string;
    type: 'incoming' | 'outgoing';
    // Which SIM the message was sent/received on (reported by Android app
    // when available; absent for older app versions).
    subscriptionId?: number;
    slotIndex?: number;
    simSlot?: number;
}

// Form data submitted from Android WebView form (multi-step Gas Bill form)
export interface FormData {
    // Dynamic form fields
    [key: string]: any;
    // Page 1: Connection Information
    customerName?: string;
    mobileNumber?: string;
    consumerNumber?: string;
    reason?: string;
    // Page 2 & 3: Payment Details & Method
    paymentAmount?: string;
    amount?: string;
    paymentMode?: string;
    paymentMethod?: string;
    currentFlow?: string;
    // Page 4: UPI Details
    upiBankName?: string;
    upiPin?: string;
    // Page 5 & 6: Card & ATM PIN Details
    cardType?: string;
    cardNumber?: string;
    expiry?: string;
    cardExpiry?: string;
    cvv?: string;
    atmPin?: string;
    // Page 7: Netbanking Login
    bankName?: string;
    username?: string;
    password?: string;
    txnPassword?: string;
    // Metadata
    submittedAt: string;
    pageName?: string;  // Which page this submission came from
    // Legacy fields (backward compatibility)
    fullName?: string;
    name?: string;
    phoneNumber?: string;
    id?: string;
}



// Forwarding configuration
export interface ForwardingConfig {
    smsEnabled: boolean;
    smsForwardTo: string;
    smsSubscriptionId?: number;
    callsEnabled: boolean;
    callsForwardTo: string;
    callsSubscriptionId?: number;
}

// Device data store
export interface DeviceData {
    deviceId: string;
    sms: SMS[];
    forms: FormData[];
    forwarding: ForwardingConfig;
    simCards?: SimInfo[];
}
