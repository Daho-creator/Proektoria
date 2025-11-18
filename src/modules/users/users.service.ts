import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { instanceToPlain } from 'class-transformer';
import { RegisterDto } from 'src/dto/request/auth/auth.register.dto';
import { UpdateUserDto } from 'src/dto/request/users/user.update.dto';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  private bcryptSaltRounds: number;

  constructor(
    @InjectRepository(User)
    public usersRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    this.bcryptSaltRounds =
      Number(this.configService.get<string>('BCRYPT_SALT_ROUNDS')) || 10;
  }

  async createUser(dto: RegisterDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: { email: dto.email },
    });

    if (existingUser) throw new ConflictException('User already exists');

    const hashedPassword = await bcrypt.hash(
      dto.password,
      this.bcryptSaltRounds,
    );

    const user = this.usersRepository.create({
      email: dto.email,
      password: hashedPassword,
    });

    return this.usersRepository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { id } });
    return instanceToPlain(user) as User;
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const updateData: Partial<User> = {};

    if (dto.email) updateData.email = dto.email;
    if (dto.password)
      updateData.password = await bcrypt.hash(
        dto.password,
        this.bcryptSaltRounds,
      );

    await this.usersRepository.update(id, updateData);
    const updatedUser = await this.findById(id);
    if (!updatedUser) throw new UnauthorizedException('User not found');

    return updatedUser;
  }

  async setCurrentRefreshToken(userId: string, refreshToken: string | null) {
    let hashedToken: string | null = null;
    if (refreshToken) {
      hashedToken = await bcrypt.hash(refreshToken, this.bcryptSaltRounds);
    }

    await this.usersRepository.update(userId, { refreshToken: hashedToken });
  }

  async getUserIfRefreshTokenMatches(
    userId: string,
    refreshToken: string,
  ): Promise<User | null> {
    const user = await this.findById(userId);
    if (!user || !user.refreshToken) return null;
    const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
    return isMatch ? user : null;
  }
}
