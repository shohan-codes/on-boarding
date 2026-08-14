import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { StorefrontResponse } from './storefront.dto';

@Injectable()
export class StorefrontService {

    constructor(private readonly prisma: PrismaClient) {}

    async getPublishedStore(slug: string): Promise<StorefrontResponse> {
        const store = await this.prisma.store.findFirst({
            where: {
                slug,
                publishedAt: { not: null },
            },
            select: {
                name: true,
                slug: true,
                theme: true,
                logoUrl: true,
                brandColor: true,
                description: true,
                products: {
                    where: { active: true },
                    orderBy: { createdAt: 'asc' },
                    select: {
                        id: true,
                        name: true,
                        price: true,
                        currency: true,
                        category: true,
                        imageUrl: true,
                    },
                },
            },
        });

        if (!store) {
            throw new NotFoundException('Published storefront was not found');
        }

        return {
            ...store,
            products: store.products.map((product) => ({
                ...product,
                price: Number(product.price),
            })),
        };
    }
}
