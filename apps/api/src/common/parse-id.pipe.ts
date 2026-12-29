import { Injectable, NotFoundException, PipeTransform } from '@nestjs/common';

const MAX_POSTGRES_INT = 2_147_483_647;

/** An id that can't exist is reported like any other missing record. */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = /^\d{1,10}$/.test(value) ? Number(value) : 0;
    if (id < 1 || id > MAX_POSTGRES_INT) throw new NotFoundException('Not found.');
    return id;
  }
}
