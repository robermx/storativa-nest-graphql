import { BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { Resend } from 'resend';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MailModule } from './mail.module.js';
import { MailService } from './mail.service.js';

describe('MailService', () => {
  const send = vi.fn();
  let service: MailService;

  beforeEach(async () => {
    send.mockReset();
    const module = await Test.createTestingModule({ imports: [MailModule] })
      .overrideProvider(Resend)
      .useValue({ emails: { send } })
      .overrideProvider(ConfigService)
      .useValue(
        new ConfigService({
          RESEND_FROM_NAME: 'Storativa',
          RESEND_FROM_EMAIL: 'mail@example.com',
        }),
      )
      .compile();
    service = module.get(MailService);
  });

  it('sends plain text with the configured sender and returns the ID', async () => {
    send.mockResolvedValue({ data: { id: 'email-1' }, error: null });
    await expect(
      service.sendEmail('user@example.com', 'Welcome', 'Hello'),
    ).resolves.toBe('email-1');
    expect(send).toHaveBeenCalledWith({
      from: 'Storativa <mail@example.com>',
      to: 'user@example.com',
      subject: 'Welcome',
      text: 'Hello',
    });
  });

  it('handles a rejection from Resend', async () => {
    send.mockResolvedValue({ data: null, error: { message: 'Rejected' } });
    await expect(
      service.sendEmail('user@example.com', 'Welcome', 'Hello'),
    ).rejects.toThrow(BadGatewayException);
  });
});
