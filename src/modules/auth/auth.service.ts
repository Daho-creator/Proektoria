import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/entities/users/user.entity';
import { AuthResponseDto } from 'src/dto/response/auth/auth-response.dto';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from 'src/dto/request/auth/auth.register.dto';
import { LoginDto } from 'src/dto/request/auth/auth.login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.usersService.createUser(dto);
    const tokens = await this.generateToken(user.email, user.id);

    await this.usersService.setCurrentRefreshToken(
      user.id,
      tokens.refreshToken,
    );

    return tokens;
  }

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.usersRepository.findOne({
      where: { email },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordMatching = await bcrypt.compare(password, user.password);
    if (!isPasswordMatching)
      throw new UnauthorizedException('Invalid credentials');

    return user;
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(dto.email, dto.password);
    const tokens = await this.generateToken(user.email, user.id);
    await this.usersService.setCurrentRefreshToken(
      user.id,
      tokens.refreshToken,
    );

    return tokens;
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
  ): Promise<AuthResponseDto> {
    const user = await this.usersService.getUserIfRefreshTokenMatches(
      userId,
      refreshToken,
    );
    if (!user) throw new UnauthorizedException('Invalid refresh token');

    const tokens = await this.generateToken(user.email, user.id);

    await this.usersService.setCurrentRefreshToken(
      user.id,
      tokens.refreshToken,
    );

    return tokens;
  }

  async logout(userId: string) {
    await this.usersService.setCurrentRefreshToken(userId, null);
  }

  async generateToken(email: string, id: string): Promise<AuthResponseDto> {
    const payload = { sub: id, email: email };
    return {
      accessToken: await this.jwtService.signAsync(payload, {
        expiresIn: '15m',
      }),
      refreshToken: await this.jwtService.signAsync(payload, {
        expiresIn: '7d',
      }),
    };
  }
}
