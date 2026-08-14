import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiRoute } from '@workspace/nestjs/http';
import { Public } from '@workspace/nestjs/decorators';
import { AuthSessionResponse, LoginRequest, RegisterRequest } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    @ApiRoute({
        summary: 'Register a new store owner',
        status: HttpStatus.CREATED,
        auth: false,
        conflict: true,
        responseType: AuthSessionResponse,
    })
    register(@Body() request: RegisterRequest) {
        return this.authService.register(request);
    }

    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiRoute({
        summary: 'Log in as a store owner',
        auth: false,
        responseType: AuthSessionResponse,
    })
    login(@Body() request: LoginRequest) {
        return this.authService.login(request);
    }
}
