import React from 'react';
import { PrescriptionStatus, OrderStatus } from '../../types';

type Status = PrescriptionStatus | OrderStatus | string;

const classMap: Record<string, string> = {
  PENDING:                        'badge badge-pending',
  UPLOAD_PENDING:                 'badge badge-pending',
  APPROVED:                       'badge badge-approved',
  PHARMACIST_APPROVED:            'badge badge-approved',
  PAYMENT_CONFIRMED:              'badge badge-approved',
  DELIVERED:                      'badge badge-approved',
  REJECTED:                       'badge badge-rejected',
  CANCELLED:                      'badge badge-rejected',
  UPLOAD_FAILED:                  'badge badge-rejected',
  EXPIRED:                        'badge badge-expired',
  CONSUMED:                       'badge badge-consumed',
  PLACED:                         'badge badge-info',
  AWAITING_PRESCRIPTION_APPROVAL: 'badge badge-pending',
  PAYMENT_PENDING:                'badge badge-warning',
  PACKED:                         'badge badge-info',
  DISPATCHED:                     'badge badge-info',
};

const labelMap: Record<string, string> = {
  AWAITING_PRESCRIPTION_APPROVAL: 'Awaiting Pharmacist',
  PHARMACIST_APPROVED:            'Pharmacist Approved',
  PAYMENT_CONFIRMED:              'Payment Confirmed',
  UPLOAD_PENDING:                 'Upload Pending',
  UPLOAD_FAILED:                  'Upload Failed',
  PAYMENT_PENDING:                'Payment Pending',
};

interface Props { status: Status; }

const StatusBadge: React.FC<Props> = ({ status }) => (
  <span className={classMap[status] ?? 'badge badge-info'}>
    {labelMap[status] ?? status.replace(/_/g, ' ')}
  </span>
);

export default StatusBadge;
