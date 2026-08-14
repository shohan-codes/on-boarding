import { parseCsv } from '@workspace/nestjs/utils';
import { createHash } from 'node:crypto';

export class ProductCsvError extends Error {}

export type ImportedProductRow = {
    name: string;
    price: number;
    category?: string;
    inventory: number;
    imageUrl?: string;
};

export function parseProductCsv(input: string): {
    rows: ImportedProductRow[];
    skipped: number;
} {
    const csvRows = parseCsv(input);
    if (csvRows.length < 2) return { rows: [], skipped: 0 };

    const headers = csvRows[0].map((header) => header.trim().toLowerCase());
    const nameIndex = headers.indexOf('name');
    const priceIndex = headers.indexOf('price');
    const categoryIndex = headers.indexOf('category');
    const inventoryIndex = headers.indexOf('inventory');
    const imageIndex = headers.findIndex((header) =>
        ['image', 'imageurl', 'image_url'].includes(header),
    );

    if (nameIndex < 0 || priceIndex < 0) {
        throw new ProductCsvError('CSV must include name and price columns');
    }

    const rows: ImportedProductRow[] = [];
    let skipped = 0;

    for (const row of csvRows.slice(1)) {
        const name = row[nameIndex]?.trim() ?? '';
        const price = Number(row[priceIndex]);
        const inventory =
            inventoryIndex >= 0 ? Number(row[inventoryIndex] || 0) : 0;

        if (
            !name ||
            !Number.isFinite(price) ||
            price < 0 ||
            !Number.isInteger(inventory) ||
            inventory < 0
        ) {
            skipped += 1;
            continue;
        }

        rows.push({
            name,
            price,
            inventory,
            ...(categoryIndex >= 0 && row[categoryIndex]?.trim()
                ? { category: row[categoryIndex].trim() }
                : {}),
            ...(imageIndex >= 0 && row[imageIndex]?.trim()
                ? { imageUrl: row[imageIndex].trim() }
                : {}),
        });
    }

    return { rows, skipped };
}

export function productSourceKey(row: ImportedProductRow): string {
    return createHash('sha256')
        .update(
            `${row.name}|${row.price}|${row.category ?? ''}|${row.inventory}|${row.imageUrl ?? ''}`,
        )
        .digest('hex');
}
