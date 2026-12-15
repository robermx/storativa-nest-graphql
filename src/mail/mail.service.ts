import { BadGatewayException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private readonly from: string;

  constructor(
    @Inject(Resend) private readonly resend: Resend,
    @Inject(ConfigService) config: ConfigService,
  ) {
    const name = config.getOrThrow<string>('RESEND_FROM_NAME');
    const email = config.getOrThrow<string>('RESEND_FROM_EMAIL');
    this.from = `${name} <${email}>`;
  }

  async sendEmail(to: string, subject: string, text: string): Promise<string> {
    const { data, error } = await this.resend.emails.send({
      from: this.from,
      to,
      subject,
      text,
    });

    if (error || !data) {
      throw new BadGatewayException('Failed to send email');
    }

    return data.id;
  }
}
