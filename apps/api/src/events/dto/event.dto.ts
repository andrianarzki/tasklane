import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsISO8601,
  IsOptional,
  IsUUID,
  Matches,
  MaxLength,
  registerDecorator,
  ValidateNested,
} from 'class-validator';
import { PaginationQuery } from '../../common/pagination';
import { EVENT_NAMES, EventName } from '../event-names';

const MAX_PROPERTIES = 10;
const MAX_TEXT = 200;

/** Small flat objects only: no nested data, no operators, no large text. */
export function isFlatProperties(value: unknown): boolean {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  return (
    entries.length <= MAX_PROPERTIES &&
    entries.every(
      ([key, item]) =>
        /^[a-z][a-z0-9_]{0,39}$/.test(key) &&
        (item === null ||
          typeof item === 'boolean' ||
          (typeof item === 'number' && Number.isFinite(item)) ||
          (typeof item === 'string' && item.length <= MAX_TEXT)),
    )
  );
}

const IsFlatProperties = () => (target: object, propertyName: string) =>
  registerDecorator({
    name: 'isFlatProperties',
    target: target.constructor,
    propertyName,
    options: { message: 'Use up to 10 snake_case keys with short, simple values.' },
    validator: { validate: isFlatProperties },
  });

export class TrackEventDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  eventId: string;

  @ApiProperty({ enum: EVENT_NAMES })
  @IsIn(EVENT_NAMES)
  name: EventName;

  @ApiProperty({ example: '/tasks/12' })
  @Matches(/^\/[^?#]*$/, { message: 'Use a path without a query string.' })
  @MaxLength(300)
  page: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  sessionId: string;

  @ApiProperty({ format: 'date-time' })
  @IsISO8601({ strict: true })
  occurredAt: string;

  @ApiPropertyOptional({ type: Object, example: { task_id: 12 } })
  @IsOptional()
  @IsFlatProperties()
  properties?: Record<string, string | number | boolean | null>;
}

export class TrackEventsDto {
  @ApiProperty({ type: [TrackEventDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => TrackEventDto)
  events: TrackEventDto[];
}

export class ListEventsQuery extends PaginationQuery {
  @ApiPropertyOptional({ enum: EVENT_NAMES })
  @IsOptional()
  @IsIn(EVENT_NAMES)
  name?: EventName;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'Inclusive' })
  @IsOptional()
  @IsISO8601({ strict: true })
  from?: string;

  @ApiPropertyOptional({ format: 'date-time', description: 'Exclusive' })
  @IsOptional()
  @IsISO8601({ strict: true })
  to?: string;
}
