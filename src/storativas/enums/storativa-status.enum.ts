import { registerEnumType } from '@nestjs/graphql';

export enum StorativaStatus {
  DRAFT = 'draft',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

registerEnumType(StorativaStatus, { name: 'StorativaStatus' });
