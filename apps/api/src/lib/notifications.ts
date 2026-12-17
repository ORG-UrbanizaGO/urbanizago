import type { Prisma } from '@prisma/client';
export async function notify(tx: Prisma.TransactionClient, userId: string, type: string, title: string, message: string, occurrenceId?: string) { await tx.notification.create({ data: { userId, type, title, message, occurrenceId } }); }
