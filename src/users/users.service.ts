import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import bcrypt from 'bcryptjs';

import { User } from './entities/user.entity.js';
import { SignupInput } from '../auth/dto/index.js';
import { ValidRoles } from '../auth/enums/valid-roles.enum.js';
import { capitalizeFullName } from '../common/helpers/capitalize-full-name.js';

import { handleException } from '../common/helpers/handleException.js';
import { CatchError } from '../common/interfaces/catch-error.interface.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async create(signupInput: SignupInput): Promise<User> {
    try {
      return await this.createWithPasswordHash(
        signupInput,
        bcrypt.hashSync(signupInput.password),
      );
    } catch (error) {
      throw handleException(error as CatchError, 'UserService');
    }
  }

  async findAll(roles: ValidRoles[]): Promise<User[]> {
    if (roles.length === 0) {
      return this.userModel.find().exec();
    }
    return this.userModel
      .find({
        roles: { $in: roles } as any,
      })
      .exec();
  }

  /** Exclusive Method - Just for signin */
  async findOneByEmailForSignin(email: string): Promise<User> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user)
      /** if the email was not founded  */
      // throw new NotFoundException(`User with email: ${email} not found`);

      throw new BadRequestException('Invalid credentials');
    return user;
  }

  async findOneById(id: string): Promise<User> {
    const user = await this.userModel
      .findById({ _id: id })
      .select('-password')
      .exec();
    if (!user) throw new NotFoundException(`User with id: ${id} not found`);
    return user;
  }

  // update(id: number, updateUserInput: UpdateUserInput) {
  //   return `This action updates a #${id} user`;
  // }

  async block(id: string, currentUser: User): Promise<User> {
    const currentUserId = currentUser._id.toString();
    const idToStr = id.toString();

    if (currentUserId === idToStr)
      throw new ConflictException(
        `user ${capitalizeFullName(currentUser.fullName)} cannot be updated by himself`,
      );

    const user = await this.findOneById(id);

    if (!user.isActive) {
      throw new NotAcceptableException(
        `User ${capitalizeFullName(user.fullName)} is already inactive`,
      );
    }

    const userToBlock = await this.userModel
      .findByIdAndUpdate(
        user._id,
        {
          $set: {
            isActive: false,
            lastUpdateBy: currentUser._id,
          },
        },
        { returnDocument: 'after' },
      )
      .populate('lastUpdateBy')
      .exec();

    if (!userToBlock) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return userToBlock;
  }

  async findCredentials(email: string) {
    const user = await this.userModel.findOne({ email }).exec();

    if (!user) return null;

    return { user, passwordHash: user.password };
  }

  async createWithPasswordHash(
    signupInput: SignupInput,
    passwordHash: string,
  ): Promise<User> {
    const newUser = new this.userModel({
      fullName: signupInput.fullName,
      email: signupInput.email,
      password: passwordHash,
    });

    return newUser.save();
  }

  async updatePasswordHash(
    id: string,
    passwordHash: string,
    currentHash?: string,
  ): Promise<void> {
    const result = await this.userModel
      .updateOne(
        {
          _id: id,
          ...(currentHash !== undefined && { password: currentHash }),
        },
        { $set: { password: passwordHash } },
      )
      .exec();

    if (!result.matchedCount) {
      throw new ConflictException('Password could not be updated');
    }
  }

  async markEmailVerified(userId: string, email: string): Promise<boolean> {
    const result = await this.userModel
      .updateOne({ _id: userId, email }, { $set: { emailVerified: true } })
      .exec();

    return result.matchedCount === 1;
  }
}
