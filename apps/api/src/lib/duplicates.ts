import type { Prisma } from '@prisma/client';
import { env } from '../config/env';
export async function settings(tx: Prisma.TransactionClient) { const rows = await tx.setting.findMany(); const values = Object.fromEntries(rows.map(r => [r.key, r.value])); return { radius: values.duplicateRadius ?? env.DUPLICATE_RADIUS_METERS, hours: values.duplicateHours ?? env.DUPLICATE_WINDOW_HOURS }; }
export function distance(a: {
    latitude: number;
    longitude: number;
}, b: {
    latitude: number;
    longitude: number;
}) { const rad = (n: number) => n * Math.PI / 180; const dlat = rad(b.latitude - a.latitude), dlon = rad(b.longitude - a.longitude); const h = Math.sin(dlat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dlon / 2) ** 2; return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, h))); }
