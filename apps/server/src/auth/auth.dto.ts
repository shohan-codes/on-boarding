import { AccountRole } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class RegisterRequest {
    @ApiProperty({ example: 'Alex Morgan' })
    @IsString()
    @Length(2, 80)
    name!: string;

    @ApiProperty({ example: 'alex@example.com' })
    @IsEmail()
    @MaxLength(254)
    email!: string;

    @ApiProperty({ example: 'strong-password', minLength: 8 })
    @IsString()
    @MinLength(8)
    @MaxLength(128)
    password!: string;
}

export class LoginRequest {
    @ApiProperty({ example: 'alex@example.com' })
    @IsEmail()
    @MaxLength(254)
    email!: string;

    @ApiProperty({ example: 'strong-password' })
    @IsString()
    @MinLength(8)
    @MaxLength(128)
    password!: string;
}

export class AuthUserResponse {
    @ApiProperty()
    id!: string;

    @ApiProperty()
    name!: string;

    @ApiProperty()
    email!: string;

    @ApiProperty({ enum: AccountRole })
    role!: AccountRole;
}

export class AuthSessionResponse {
    @ApiProperty()
    accessToken!: string;

    @ApiProperty({ type: AuthUserResponse })
    user!: AuthUserResponse;
}
