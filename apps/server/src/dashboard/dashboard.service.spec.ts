import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ChecklistKey, ChecklistStatus, PrismaClient } from '@prisma/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPrismaMock } from '@workspace/nestjs/prisma/testing';
import { DashboardService } from './dashboard.service';

const prismaMock = createPrismaMock<PrismaClient>();

describe('DashboardService', () => {
    let service: DashboardService;

    beforeEach(() => {
        service = new DashboardService(prismaMock);
    });

    it('does not expose a store that is not owned by the authenticated owner', async () => {
        prismaMock.store.findFirst.mockResolvedValue(null);

        await expect(
            service.getDashboard('owner_1', 'store_2'),
        ).rejects.toBeInstanceOf(NotFoundException);
        expect(prismaMock.store.findFirst).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: 'store_2', ownerId: 'owner_1' },
            }),
        );
    });

    it('creates a successful test order only when core order setup is ready', async () => {
        const readyStore = {
            id: 'store_1',
            ownerId: 'owner_1',
            name: 'Northstar Goods',
            slug: 'northstar-goods',
            currency: 'USD',
            deliveryRequired: false,
            publishedAt: null,
            customDomain: null,
            domainDeferred: false,
            taxesReviewed: false,
            products: [{ id: 'product_1' }],
            paymentMethods: [{ id: 'payment_1' }],
            deliveryMethod: null,
            invitations: [],
            subscription: null,
            checklist: [],
            testOrder: null,
            onboardingSession: { steps: [], selectedPlanKey: 'trial' },
        };
        prismaMock.store.findFirst
            .mockResolvedValueOnce(readyStore as never)
            .mockResolvedValueOnce({
                ...readyStore,
                testOrder: { id: 'test_order_1' },
            } as never);
        prismaMock.testOrder.upsert.mockResolvedValue({
            id: 'test_order_1',
        } as never);

        const result = await service.completeTestOrder('owner_1', 'store_1');

        expect(prismaMock.testOrder.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ where: { storeId: 'store_1' } }),
        );
        expect(
            result.checklist.find(
                (item) => item.key === ChecklistKey.PLACE_TEST_ORDER,
            )?.status,
        ).toBe(ChecklistStatus.COMPLETED);
        expect(result.readyToPublish).toBe(true);
    });

    it('does not publish before a successful test order exists', async () => {
        prismaMock.store.findFirst.mockResolvedValue({
            id: 'store_1',
            ownerId: 'owner_1',
            currency: 'USD',
            deliveryRequired: false,
            products: [{ id: 'product_1' }],
            paymentMethods: [{ id: 'payment_1' }],
            deliveryMethod: null,
            testOrder: null,
        } as never);

        await expect(
            service.publishStore('owner_1', 'store_1'),
        ).rejects.toThrow(
            'Complete a successful test order before publishing the store',
        );
        expect(prismaMock.store.update).not.toHaveBeenCalled();
    });

    it('does not allow derived checklist items to be manually completed', async () => {
        prismaMock.store.findFirst.mockResolvedValue({
            id: 'store_1',
            ownerId: 'owner_1',
        } as never);

        await expect(
            service.updateChecklist(
                'owner_1',
                'store_1',
                ChecklistKey.ADD_PRODUCTS,
                {
                    status: ChecklistStatus.COMPLETED,
                },
            ),
        ).rejects.toBeInstanceOf(BadRequestException);
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
});
