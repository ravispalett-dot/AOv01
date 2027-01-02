import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isOfflineOrTimeoutError,
  OperationType,
} from '../firebase';

export type CustomerSupportStatus = 'open' | 'in_progress' | 'resolved';
export type CustomerSupportSource = 'mobile-menu' | 'desktop-footer' | 'app';

export interface CustomerSupportTicket {
  id: string;
  name: string;
  mobileNumber: string;
  aoId: string;
  comment: string;
  status: CustomerSupportStatus;
  source?: CustomerSupportSource;
  ownerUid?: string;
  adminNote?: string;
  submittedAtIso: string;
  resolvedAtIso?: string;
  createdAtMs: number;
}

export interface CustomerSupportFormInput {
  name: string;
  mobileNumber: string;
  aoId: string;
  comment: string;
  source?: CustomerSupportSource;
}

export interface CustomerSupportValidationErrors {
  name?: string;
  mobileNumber?: string;
  aoId?: string;
  comment?: string;
}

export const CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH = 300;
const COLLECTION_NAME = 'customerSupportTickets';
const MAX_ADMIN_TICKETS_LIMIT = 200;

function generateSupportTicketId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `AO-SUP-${ts}-${rand}`;
}

export function validateCustomerSupportInput(
  input: CustomerSupportFormInput
): CustomerSupportValidationErrors {
  const errors: CustomerSupportValidationErrors = {};
  const name = input.name.trim();
  const mobile = input.mobileNumber.trim();
  const aoId = input.aoId.trim();
  const comment = input.comment.trim();

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2) {
    errors.name = 'Please enter at least 2 characters for your name.';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!mobile) {
    errors.mobileNumber = 'Mobile Number is required.';
  } else if (!/^[0-9+\-\s()]{7,24}$/.test(mobile)) {
    errors.mobileNumber = 'Enter a valid mobile number (digits, +, -, spaces only).';
  } else {
    const digitsOnly = mobile.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      errors.mobileNumber = 'Mobile number must contain between 10 and 15 digits.';
    }
  }

  if (!aoId) {
    errors.aoId = 'AO ID is required.';
  } else if (aoId.length < 2) {
    errors.aoId = 'Please enter a valid AO ID.';
  } else if (aoId.length > 64) {
    errors.aoId = 'AO ID must be 64 characters or fewer.';
  }

  if (!comment) {
    errors.comment = 'Comment is required.';
  } else if (input.comment.length > CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH) {
    errors.comment = `Comment cannot exceed ${CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH} characters.`;
  }

  return errors;
}

function mapDocToTicket(
  docId: string,
  data: Record<string, unknown>
): CustomerSupportTicket {
  const rawStatus = String(data.status || 'open');
  const status: CustomerSupportStatus =
    rawStatus === 'in_progress' || rawStatus === 'resolved' ? rawStatus : 'open';

  const submittedAtIso =
    typeof data.submittedAtIso === 'string' && data.submittedAtIso.trim()
      ? data.submittedAtIso
      : new Date().toISOString();

  const createdTs = data.createdAt as Timestamp | undefined;
  let createdAtMs = Date.parse(submittedAtIso);
  if (createdTs && typeof createdTs.toMillis === 'function') {
    createdAtMs = createdTs.toMillis();
  }
  if (!Number.isFinite(createdAtMs)) {
    createdAtMs = Date.now();
  }

  const rawSource = String(data.source || '');
  const source: CustomerSupportSource | undefined =
    rawSource === 'mobile-menu' || rawSource === 'desktop-footer' || rawSource === 'app'
      ? rawSource
      : undefined;

  return {
    id: typeof data.id === 'string' && data.id ? data.id : docId,
    name: typeof data.name === 'string' ? data.name : '',
    mobileNumber: typeof data.mobileNumber === 'string' ? data.mobileNumber : '',
    aoId: typeof data.aoId === 'string' ? data.aoId : '',
    comment: typeof data.comment === 'string' ? data.comment : '',
    status,
    source,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
    submittedAtIso,
    resolvedAtIso:
      typeof data.resolvedAtIso === 'string' && data.resolvedAtIso.trim()
        ? data.resolvedAtIso
        : undefined,
    createdAtMs,
  };
}

export async function submitCustomerSupportTicket(
  input: CustomerSupportFormInput
): Promise<CustomerSupportTicket> {
  const errors = validateCustomerSupportInput(input);
  const firstError = Object.values(errors)[0];
  if (firstError) {
    throw new Error(firstError);
  }

  const id = generateSupportTicketId();
  const submittedAtIso = new Date().toISOString();
  const name = input.name.trim().slice(0, 120);
  const mobileNumber = input.mobileNumber.trim().slice(0, 24);
  const aoId = input.aoId.trim().slice(0, 64);
  const comment = input.comment.trim().slice(0, CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH);
  const source: CustomerSupportSource = input.source || 'app';

  const payload: Record<string, unknown> = {
    id,
    name,
    mobileNumber,
    aoId,
    comment,
    status: 'open',
    source,
    submittedAtIso,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const uid = auth.currentUser?.uid;
  if (uid && /^[a-zA-Z0-9_\-]+$/.test(uid) && uid.length <= 128) {
    payload.ownerUid = uid;
  }

  const docPath = `${COLLECTION_NAME}/${id}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, id), payload);
  } catch (error) {
    if (isOfflineOrTimeoutError(error)) {
      throw new Error(
        'Unable to reach the support server right now. Please check your connection and try again.'
      );
    }
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    id,
    name,
    mobileNumber,
    aoId,
    comment,
    status: 'open',
    source,
    ownerUid: typeof payload.ownerUid === 'string' ? payload.ownerUid : undefined,
    submittedAtIso,
    createdAtMs: Date.now(),
  };
}

export function subscribeCustomerSupportTickets(
  onData: (tickets: CustomerSupportTicket[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTION_NAME),
    orderBy('createdAt', 'desc'),
    limit(MAX_ADMIN_TICKETS_LIMIT)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tickets = snapshot.docs.map((docSnap) =>
        mapDocToTicket(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      onData(tickets);
    },
    (error) => {
      if (isOfflineOrTimeoutError(error)) {
        onError?.('Unable to reach Firestore right now. Please check your connection.');
        return;
      }
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch (handled) {
        onError?.(
          handled instanceof Error
            ? handled.message
            : 'Unable to load customer support submissions.'
        );
      }
    }
  );
}

export async function fetchCustomerSupportTickets(): Promise<CustomerSupportTicket[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    orderBy('createdAt', 'desc'),
    limit(MAX_ADMIN_TICKETS_LIMIT)
  );
  try {
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) =>
      mapDocToTicket(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function updateCustomerSupportTicket(
  ticketId: string,
  updates: {
    status?: CustomerSupportStatus;
    adminNote?: string;
  }
): Promise<void> {
  const patch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.status) {
    patch.status = updates.status;
    patch.resolvedAtIso =
      updates.status === 'resolved' ? new Date().toISOString() : '';
  }

  if (typeof updates.adminNote === 'string') {
    patch.adminNote = updates.adminNote.trim().slice(0, 1000);
  }

  const docPath = `${COLLECTION_NAME}/${ticketId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, ticketId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCustomerSupportTicket(ticketId: string): Promise<void> {
  const docPath = `${COLLECTION_NAME}/${ticketId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, ticketId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
