import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migrationPath = resolve(
    __dirname,
    '../../prisma/migrations/20260810143000_onboarding_json_state/migration.sql',
);

describe('onboarding JSON migration', () => {
    it('copies every temporary child collection before dropping old tables', () => {
        const sql = readFileSync(migrationPath, 'utf8');
        const update = sql.indexOf('UPDATE "OnboardingSession"');

        expect(update).toBeGreaterThan(-1);
        for (const field of [
            '"steps"',
            '"productDrafts"',
            '"paymentDrafts"',
            '"invitations"',
        ]) {
            expect(sql.indexOf(field, update)).toBeGreaterThan(update);
        }

        for (const table of [
            'OnboardingStepProgress',
            'OnboardingProductDraft',
            'OnboardingPaymentDraft',
            'OnboardingTeamInvitation',
        ]) {
            const source = sql.indexOf(`FROM "${table}"`, update);
            const drop = sql.indexOf(`DROP TABLE "${table}"`);
            expect(source).toBeGreaterThan(update);
            expect(drop).toBeGreaterThan(source);
        }
    });
});
