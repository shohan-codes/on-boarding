import { describe, expect, it } from 'vitest';
import {
    ProductCsvError,
    parseProductCsv,
    productSourceKey,
} from './onboarding-product-import';

describe('onboarding product CSV import', () => {
    it('parses quoted commas and escaped quotes', () => {
        const result = parseProductCsv(
            'name,price,inventory\n"Bag, Blue",12.5,3\n"My ""Special"" Bag",20,1',
        );

        expect(result).toEqual({
            rows: [
                { name: 'Bag, Blue', price: 12.5, inventory: 3 },
                { name: 'My "Special" Bag', price: 20, inventory: 1 },
            ],
            skipped: 0,
        });
    });

    it('creates stable source keys for retries', () => {
        const row = { name: 'Bag', price: 12.5, inventory: 3 };
        expect(productSourceKey(row)).toBe(productSourceKey(row));
    });
    it('rejects CSV files without required headers', () => {
        expect(() => parseProductCsv('title,cost\nBag,12.5')).toThrow(
            ProductCsvError,
        );
    });

});
