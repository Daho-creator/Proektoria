import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserResponseDto } from 'src/dto/response/users/user-response.dto';
import { UpdateUserDto } from 'src/dto/request/users/user.update.dto';
import { User } from 'src/common/decorators/user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@User('sub') userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();
    return plainToInstance(UserResponseDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(@User('sub') userId: string, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();

    const updatedUser = await this.usersService.updateUser(userId, dto);

    return {
      message: 'Profile updated',
      user: plainToInstance(UserResponseDto, updatedUser),
    };
  }
}
