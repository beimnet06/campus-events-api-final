
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';

import { Role, AuthenticatedUser } from './auth.model.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  private users: AuthenticatedUser[] = [];

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = this.users.find(
      (user) => user.email === dto.email,
    );

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password);

    // Only approved email addresses can register as ORGANIZER.
    const organizerEmails =
      this.configService.get<string>('ORGANIZER_EMAILS') ?? '';

    const approvedEmails = organizerEmails
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    const isApprovedOrganizer = approvedEmails.includes(
      dto.email.toLowerCase(),
    );

    const newUser: AuthenticatedUser = {
      id: randomUUID(),
      username: dto.username,
      email: dto.email,
      passwordHash,
      role: isApprovedOrganizer ? Role.ORGANIZER : Role.STUDENT,
    };

    this.users.push(newUser);

    this.logger.log('New user registered');

    const { passwordHash: _, ...safeUser } = newUser;

    return {
      message: 'User registered successfully',
      user: safeUser,
    };
  }

  private async generateTokens(user: AuthenticatedUser) {
    const payload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    const refreshSecret =
      this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: refreshSecret,
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  async login(email: string, password: string) {
    const user = this.users.find(
      (item) => item.email === email,
    );

    if (
      !user ||
      !(await argon2.verify(user.passwordHash, password))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.generateTokens(user);

    user.refreshTokenHash = await argon2.hash(tokens.refreshToken);

    const {
      passwordHash: _,
      refreshTokenHash: __,
      ...safeUser
    } = user;

    this.logger.log('User login successful');

    return {
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      user: safeUser,
    };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = this.users.find(
      (item) => item.id === userId,
    );

    if (
      !user ||
      !user.refreshTokenHash ||
      !(await argon2.verify(user.refreshTokenHash, refreshToken))
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(user);

    user.refreshTokenHash = await argon2.hash(tokens.refreshToken);

    return {
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    };
  }

  async logout(userId: string) {
    const user = this.users.find(
      (item) => item.id === userId,
    );

    if (user) {
      user.refreshTokenHash = undefined;
    }

    this.logger.log('User logged out');

    return {
      message: 'Logged out successfully',
    };
  }
}
