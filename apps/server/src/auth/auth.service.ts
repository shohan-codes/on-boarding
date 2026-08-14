import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AccountRole, PrismaClient } from '@prisma/client';
import { hashPassword, verifyPassword } from '@workspace/nestjs/security';
import { AuthSessionResponse, LoginRequest, RegisterRequest } from './auth.dto';

@Injectable()
export class AuthService {

    constructor(
        private readonly prisma: PrismaClient,
        private readonly jwtService: JwtService,
    ) {}

    async register(request: RegisterRequest): Promise<AuthSessionResponse> {
        const email = request.email.trim().toLowerCase();
        const existing = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existing) {
            throw new ConflictException(
                'An account already exists for this email',
            );
        }

        const passwordHash = await hashPassword(request.password);
        const user = await this.prisma.$transaction(async (tx) => {
            const createdUser = await tx.user.create({
                data: {
                    name: request.name.trim(),
                    email,
                    passwordHash,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            });

            await tx.onboardingSession.create({
                data: { ownerId: createdUser.id },
            });

            return createdUser;
        });

        return this.createSession(user);
    }

    async login(request: LoginRequest): Promise<AuthSessionResponse> {
        const email = request.email.trim().toLowerCase();
        const user = await this.prisma.user.findUnique({ where: { email } });

        if (
            !user ||
            !(await verifyPassword(request.password, user.passwordHash))
        ) {
            throw new UnauthorizedException('Invalid email or password');
        }

        return this.createSession(user);
    }

    private async createSession(user: {
        id: string;
        name: string;
        email: string;
        role: AccountRole;
    }): Promise<AuthSessionResponse> {
        const accessToken = await this.jwtService.signAsync({
            sub: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        };
    }
}
