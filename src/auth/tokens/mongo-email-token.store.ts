import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  AuthenticationStorage,
  type EmailTokenPurpose,
  type EmailTokenStore,
} from '@nestjs/authentication';
import { EmailToken } from './email-token.schema.js';

@Injectable()
export class MongoEmailTokenStore implements EmailTokenStore {
  constructor(
    @InjectModel(EmailToken.name)
    private readonly tokens: Model<EmailToken>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ emailTokens: this });
  }

  async saveEmailToken(record: EmailToken): Promise<void> {
    await this.tokens.create(record);

    await this.tokens.deleteMany({
      expiresAt: { $lte: record.createdAt },
    });

    const extra = await this.tokens
      .find({}, '_id')
      .sort({ expiresAt: -1 })
      .skip(10_000)
      .lean();

    if (extra.length) {
      await this.tokens.deleteMany({
        _id: { $in: extra.map((token) => token._id) },
      });
    }
  }

  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailToken | undefined> {
    const token = await this.tokens
      .findOneAndDelete({ id, purpose })
      .select('-_id')
      .lean<EmailToken>();

    return token ?? undefined;
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.tokens.deleteMany({ userId, purpose });
  }
}
