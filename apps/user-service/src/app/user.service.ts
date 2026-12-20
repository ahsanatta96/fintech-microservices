import { User } from '@fintech-microservices/shared/database';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export interface CreateUserInput {
  email: string;
  name: string;
  password: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Create a new user
   *
   * @param input - The input data for creating a user
   * @returns The created user
   */
  async create(input: CreateUserInput): Promise<User> {
    const existingUser = await this.findByEmail(input.email);

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const user = this.userRepository.create(input);
    return this.userRepository.save(user);
  }

  /**
   * Find a user by email
   *
   * @param email - The email of the user
   * @returns The user if found, null otherwise
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  /**
   * Find a user by id
   *
   * @param id - The id of the user
   * @returns The user if found, null otherwise
   */
  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }
}
