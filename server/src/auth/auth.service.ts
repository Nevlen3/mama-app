import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(phone_number: string, password: string, display_name: string) {
    const existing = await this.usersRepository.findOne({ where: { phone_number } });
    if (existing) {
      throw new Error('User already exists');
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = this.usersRepository.create({
      phone_number,
      password_hash,
      display_name,
      is_online: true,
    });

    await this.usersRepository.save(user);
    return this.generateToken(user);
  }

  async login(phone_number: string, password: string) {
    const user = await this.usersRepository.findOne({ where: { phone_number } });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    user.is_online = true;
    await this.usersRepository.save(user);

    return this.generateToken(user);
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  private generateToken(user: User) {
    const payload = {
      sub: user.id,
      phone_number: user.phone_number,
      display_name: user.display_name,
    };

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '24h' }),
      user: {
        id: user.id,
        phone_number: user.phone_number,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
      },
    };
  }

  async logout(userId: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (user) {
      user.is_online = false;
      user.last_seen = new Date();
      await this.usersRepository.save(user);
    }
  }
}
