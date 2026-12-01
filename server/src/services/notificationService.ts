import { prisma } from '../utilities/prisma.js';

/**
 * Replaceable Notification & Future Email/SMS Interface.
 * In offline localhost mode, notifications are strictly stored in SQLite (`Notification` table).
 * External Email / WhatsApp / SMS providers are intentionally disabled until future deployment.
 */
export interface ExternalDispatchStatus {
  provider: 'offline_local_only';
  emailDispatched: boolean;
  whatsappDispatched: boolean;
  note: string;
}

export async function createInAppNotification(params: {
  userId: string;
  title: string;
  body: string;
  category: 'order' | 'feedback' | 'waitlist' | 'admin' | 'stock' | 'announcement';
}): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      body: params.body,
      category: params.category,
    },
  });
}

export function getExternalMessagingStatus(): ExternalDispatchStatus {
  return {
    provider: 'offline_local_only',
    emailDispatched: false,
    whatsappDispatched: false,
    note: 'Offline localhost mode: saved locally in SQLite. External email/WhatsApp dispatch is not active.',
  };
}
