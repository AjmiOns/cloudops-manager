import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  ParseIntPipe,
} from '@nestjs/common';

// Un id doit tenir dans une colonne integer de PostgreSQL
@Injectable()
export class ParseIdPipe extends ParseIntPipe {
  async transform(value: string, metadata: ArgumentMetadata) {
    const id = await super.transform(value, metadata);
    if (id < 1 || id > 2147483647) {
      throw new BadRequestException('Identifiant invalide.');
    }
    return id;
  }
}
