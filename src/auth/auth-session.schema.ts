import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { MfaState } from '@nestjs/authentication';
import { Schema as MongooseSchema } from 'mongoose';

@Schema({ collection: 'auth_sessions', versionKey: false })
export class AuthSession {
  @Prop({ type: String, required: true, unique: true })
  id!: string;

  @Prop({ type: String, required: true, index: true })
  userId!: string;

  @Prop({ type: Date, required: true })
  createdAt!: Date;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  @Prop({ type: Date, required: true })
  lastActiveAt!: Date;

  @Prop({ type: MongooseSchema.Types.Mixed })
  mfa?: MfaState;

  @Prop({ type: MongooseSchema.Types.Mixed })
  metadata?: Record<string, unknown>;
}

export const AuthSessionSchema = SchemaFactory.createForClass(AuthSession);

AuthSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });