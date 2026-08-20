import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async getUserById(id: number) {
    return this.usersRepository.findOne({ where: { id } });
  }

  async getUserByPhoneNumber(phoneNumber: string) {
    return this.usersRepository.findOne({ where: { phone_number: phoneNumber } });
  }

  async getAllUsers() {
    return this.usersRepository.find({ select: ['id', 'phone_number', 'display_name', 'avatar_url', 'is_online'] });
  }

  async updateUserStatus(userId: number, isOnline: boolean) {
    return this.usersRepository.update(userId, { is_online: isOnline, last_seen: new Date() });
  }

  async updateUserProfile(userId: number, displayName?: string, avatarUrl?: string) {
    return this.usersRepository.update(userId, {
      display_name: displayName,
      avatar_url: avatarUrl,
    });
  }
}
