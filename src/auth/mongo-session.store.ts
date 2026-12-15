import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Model } from 'mongoose';

import { AuthSession } from './auth-session.schema.js';

type StoredSession = Omit<SessionRecord, 'extra'>;

@Injectable()
export class MongoSessionStore implements SessionStore {
  constructor(
    @InjectModel(AuthSession.name)
    private readonly sessionModel: Model<AuthSession>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const session = await this.sessionModel
      .findOne({ id })
      .select({ _id: 0 })
      .lean<StoredSession>()
      .exec();

    return session ?? undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.sessionModel.create({
      id: record.id,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastActiveAt: record.lastActiveAt,
      ...(record.mfa !== undefined && { mfa: record.mfa }),
      ...(record.metadata !== undefined && { metadata: record.metadata }),
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.sessionModel
      .updateOne(
        { id, lastActiveAt: { $lt: lastActiveAt } },
        { $set: { lastActiveAt } },
      )
      .exec();
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.sessionModel.deleteOne({ id }).exec();
    return result.deletedCount > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    return this.sessionModel
      .find({ userId })
      .select({ _id: 0 })
      .lean<StoredSession[]>()
      .exec();
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.sessionModel.deleteMany({ userId }).exec();
  }
}