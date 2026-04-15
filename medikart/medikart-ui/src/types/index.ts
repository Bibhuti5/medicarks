// ─── Auth ──────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'PHARMACIST' | 'ADMIN';
  token: string;
}

// ─── Prescription ──────────────────────────────────────────────────────────
export type PrescriptionStatus =
  | 'UPLOAD_PENDING'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'UPLOAD_FAILED';

export interface PrescriptionItem {
  medicineId: string;
  medicineName: string;
  dosage: string;
  quantity: number;
}

export interface Prescription {
  id: string;
  customerId: string;
  originalFileName: string;
  mimeType: string;
  status: PrescriptionStatus;
  pharmacistId?: string;
  pharmacistLicenseNumber?: string;
  rejectionReason?: string;
  validFrom?: string;
  validUntil?: string;
  approvedItems?: PrescriptionItem[];
  consumed: boolean;
  uploadedAt: string;
  reviewedAt?: string;
}

export interface PrescriptionSummary {
  id: string;
  originalFileName: string;
  status: PrescriptionStatus;
  consumed: boolean;
  uploadedAt: string;
  validUntil?: string;
}

// ─── Medicine / Catalog ────────────────────────────────────────────────────
export type MedicineSchedule = 'OTC' | 'SCHEDULE_H' | 'SCHEDULE_X';

export interface Medicine {
  id: string;
  name: string;
  brand: string;
  genericName: string;
  category: string;
  dosage: string;
  price: number;
  schedule: MedicineSchedule;
  requiresPrescription: boolean;
  inStock: boolean;
  manufacturer: string;
  sideEffects?: string;
  contraindications?: string;
}

// ─── Cart ──────────────────────────────────────────────────────────────────
export interface CartItem {
  medicineId: string;
  medicineName: string;
  price: number;
  quantity: number;
  requiresPrescription: boolean;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  prescriptionId?: string;
}

// ─── Order ─────────────────────────────────────────────────────────────────
export type OrderStatus =
  | 'PLACED'
  | 'AWAITING_PRESCRIPTION_APPROVAL'
  | 'PHARMACIST_APPROVED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_CONFIRMED'
  | 'PACKED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderStatusHistory {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: CartItem[];
  prescriptionId?: string;
  status: OrderStatus;
  statusHistory: OrderStatusHistory[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  placedAt: string;
}

// ─── Pharmacist Review ─────────────────────────────────────────────────────
export interface ReviewDecision {
  approved: boolean;
  rejectionReason?: string;
  validFrom?: string;
  validUntil?: string;
  approvedItems?: PrescriptionItem[];
}

// ─── Audit ─────────────────────────────────────────────────────────────────
export interface AuditEvent {
  id: string;
  eventId: string;
  actorId: string;
  actorRole: string;
  entityId: string;
  entityType: string;
  action: string;
  timestamp: string;
  payload?: Record<string, unknown>;
}
