import { applyDecorators, BadRequestException, ValidationPipe } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { ValidateIf, ValidationError } from 'class-validator';

/** Trims strings before they are validated. */
export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

/** Unlike IsOptional, this still rejects an explicit null. */
export const IsUndefinable = () =>
  applyDecorators(ValidateIf((_object, value) => value !== undefined));

/** Reads "a,b" or repeated query parameters as a list. */
export const ToList = () =>
  Transform(({ value }) => {
    if (value === undefined || value === '') return undefined;
    const parts = Array.isArray(value) ? value : String(value).split(',');
    return parts.map((part) => String(part).trim()).filter(Boolean);
  });

function collect(errors: ValidationError[], prefix = ''): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const error of errors) {
    const path = prefix + error.property;
    if (error.constraints) result[path] = Object.values(error.constraints);
    if (error.children?.length)
      Object.assign(result, collect(error.children, `${path}.`));
  }
  return result;
}

export const createValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new BadRequestException({
        message: 'Some fields are not valid.',
        errors: collect(errors),
      }),
  });
