import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import {
  CurrentUser,
  CurrentUserData,
} from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { RegisterResponseDto } from './dto/register-response.dto';
import { RegisterDto } from './dto/register.dto';
import { SetupPasswordDto } from './dto/setup-password.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticates a user and returns a JWT access token along with user information. The user must provide valid email and password credentials.',
  })
  @ApiBody({
    type: LoginDto,
    description: 'User credentials for authentication',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      'User successfully logged in. Returns JWT token and user information.',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Authentication failed. Invalid email or password provided.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Invalid input data. Email must be valid and password must be at least 6 characters long.',
  })
  public async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    this.logger.debug(`Login attempt for user: ${loginDto.email}`);

    const response = await this.authService.login(loginDto);

    this.logger.debug(`Login successful for user: ${loginDto.email}`);

    return response;
  }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Dealership registration',
    description:
      'Initiates the dealership registration process. The registration is asynchronous and requires email verification for activation.',
  })
  @ApiBody({
    type: RegisterDto,
    description:
      'Dealership registration information including personal details and dealership name',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description:
      'Registration request received successfully. User will receive activation instructions via email.',
    type: RegisterResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Invalid input data. All fields must be valid according to their constraints.',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description:
      'Registration failed. Email address or dealership name is already registered in the system.',
  })
  public async register(
    @Body() registerDto: RegisterDto,
  ): Promise<RegisterResponseDto> {
    this.logger.debug(`Registration attempt for user: ${registerDto.email}`);

    const response = await this.authService.register(registerDto);

    this.logger.debug(`Registration successful for user: ${registerDto.email}`);

    return response;
  }

  @Post('setup-password')
  @ApiOperation({ summary: 'Setup user password' })
  @ApiResponse({
    status: 200,
    description: 'Password has been successfully set up',
    type: MessageResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or expired token',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  public async setupPassword(
    @Body() setupPasswordDto: SetupPasswordDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<MessageResponseDto> {
    this.logger.debug(`Setup password request received for: ${user.email}`);

    const response = await this.authService.setupPassword(
      setupPasswordDto,
      user,
    );

    this.logger.debug(`Setup reset email sent to: ${user.email}`);

    return response;
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request password reset',
    description:
      'Initiates the password reset process. If the email exists in the system, a reset link will be sent to the user.',
  })
  @ApiBody({
    type: ForgotPasswordDto,
    description: 'Email address for password reset',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      'If the email exists, a password reset link has been sent. No indication is given if the email does not exist.',
    type: MessageResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid email address provided.',
  })
  public async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<MessageResponseDto> {
    this.logger.debug(
      `Forgot password request received for: ${forgotPasswordDto.email}`,
    );

    const response = await this.authService.forgotPassword(forgotPasswordDto);

    this.logger.debug(
      `Password reset email sent to: ${forgotPasswordDto.email}`,
    );

    return response;
  }

  @Get('me')
  @ApiOperation({
    summary: 'Get current user information',
    description:
      "Returns the current authenticated user's information including dealership details and permissions.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Returns the current user's information",
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated',
  })
  public async getCurrentUser(
    @CurrentUser() user: CurrentUserData,
  ): Promise<AuthResponseDto> {
    this.logger.debug(`Getting current user information for: ${user.email}`);

    const response = await this.authService.getCurrentUser(user);

    this.logger.debug(
      `Successfully retrieved user information for: ${user.email}`,
    );

    return response;
  }
}
