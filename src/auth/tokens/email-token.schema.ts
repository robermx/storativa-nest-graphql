import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type {
  EmailTokenPurpose,
  EmailTokenRecord,
} from '@nestjs/authentication';

@Schema({
  collection: 'auth_email_tokens',
  versionKey: false,
  id: false,
})
export class EmailToken implements EmailTokenRecord {
  @Prop({ type: String, required: true, unique: true })
  id!: string;

  @Prop({ type: String, required: true })
  userId!: string;

  @Prop({ type: String, required: true })
  email!: string;

  @Prop({
    type: String,
    required: true,
    enum: ['email-verification', 'password-reset'],
  })
  purpose!: EmailTokenPurpose;

  @Prop({ type: String })
  fingerprint?: string;

  @Prop({ type: Date, required: true })
  createdAt!: Date;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;
}

export const EmailTokenSchema =
  SchemaFactory.createForClass(EmailToken);

EmailTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
EmailTokenSchema.index({ userId: 1, purpose: 1 });