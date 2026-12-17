import { Router } from 'express';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import type { Prisma } from '@prisma/client';
import { db } from '../lib/db';
import { id, ok, text } from '../lib/http';
import { admin, authenticate, normal } from '../middlewares/auth';
import { settings } from '../lib/duplicates';
export const analytics = Router();
analytics.use(authenticate, normal);
const reportFilters = z.object({ from: z.coerce.date().optional(), to: z.coerce.date().optional(), categoryId: id.optional(), secretariatId: id.optional(), neighborhood: text(100).optional(), status: z.enum(['ABERTO', 'EM_ANALISE', 'EM_ATENDIMENTO', 'RESOLVIDO']).optional() });
async function report(v: z.infer<typeof reportFilters>) {
    const where: Prisma.OccurrenceWhereInput = { createdAt: { gte: v.from, lte: v.to }, categoryId: v.categoryId, secretariatId: v.secretariatId, neighborhood: v.neighborhood, status: v.status };
    const rows = await db.occurrence.findMany({ where, select: { id: true, protocol: true, status: true, createdAt: true, resolvedAt: true, latitude: true, longitude: true, neighborhood: true, category: { select: { name: true } }, secretariat: { select: { name: true } } }, orderBy: { createdAt: 'desc' } });
    const count = (key: (r: typeof rows[number]) => string) => {
        const m = new Map<string, number>();
        for (const r of rows) {
            const k = key(r);
            m.set(k, (m.get(k) ?? 0) + 1);
        }
        return [...m].map(([name, total]) => ({ name, total }));
    };
    const resolved = rows.filter(r => r.resolvedAt);
    return { rows, total: rows.length, open: rows.filter(r => r.status === 'ABERTO').length, analysis: rows.filter(r => r.status === 'EM_ANALISE').length, inProgress: rows.filter(r => r.status === 'EM_ATENDIMENTO').length, resolved: resolved.length, averageResolutionDays: resolved.length ? resolved.reduce((s, r) => s + (r.resolvedAt!.getTime() - r.createdAt.getTime()) / 86400000, 0) / resolved.length : 0, byCategory: count(r => r.category.name), byNeighborhood: count(r => r.neighborhood), bySecretariat: count(r => r.secretariat?.name ?? 'Não atribuída'), timeline: count(r => r.createdAt.toISOString().slice(0, 10)).sort((a, b) => a.name.localeCompare(b.name)), recent: rows.slice(0, 10), heatmap: rows.map(r => ({ latitude: r.latitude, longitude: r.longitude, weight: 1 })) };
}
analytics.get('/dashboard', admin, async (req, res) => { const { rows, ...data } = await report(reportFilters.parse(req.query)); void rows; ok(res, data); });
analytics.get('/reports', admin, async (req, res) => { const { rows, ...data } = await report(reportFilters.parse(req.query)); void rows; ok(res, data); });
const csvCell = (v: string) => '"' + (/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replaceAll('"', '""') + '"';
analytics.get('/reports/export', admin, async (req, res) => {
    const v = reportFilters.extend({ format: z.enum(['csv', 'pdf']).default('csv') }).parse(req.query);
    const data = await report(v);
    if (v.format === 'csv') {
        const lines = ['protocolo;categoria;bairro;status;data', ...data.rows.map(r => [r.protocol, r.category.name, r.neighborhood, r.status, r.createdAt.toISOString()].map(csvCell).join(';'))];
        res.attachment('ocorrencias.csv').type('text/csv').send('\ufeff' + lines.join('\n'));
        return;
    }
    res.type('application/pdf').attachment('ocorrencias.pdf');
    const pdf = new PDFDocument({ margin: 45 });
    pdf.pipe(res);
    pdf.fontSize(19).text('UrbanizaGO — Relatório de ocorrências');
    pdf.moveDown().fontSize(12).text(`Total: ${data.total} | Resolvidas: ${data.resolved}`);
    for (const r of data.rows)
        pdf.text(`${r.protocol} | ${r.category.name} | ${r.neighborhood} | ${r.status}`);
    pdf.end();
});
analytics.get('/settings/duplicates', admin, async (_req, res) => { ok(res, await settings(db)); });
analytics.patch('/settings/duplicates', admin, async (req, res) => {
    const v = z.object({ duplicateRadius: z.number().int().min(1).max(500).optional(), duplicateHours: z.number().int().min(1).max(720).optional() }).strict().parse(req.body);
    for (const [key, value] of Object.entries(v))
        if (value !== undefined)
            await db.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    ok(res, await settings(db));
});
