import { registerEnumType } from '@nestjs/graphql';

export enum StorativaLanguage {
  ES = 'es',
  EN = 'en',
}

registerEnumType(StorativaLanguage, { name: 'StorativaLanguage' });
