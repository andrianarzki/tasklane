import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/validation';

const NormalizeEmail = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

export class LoginDto {
  /** @example dewi@example.com */
  @NormalizeEmail()
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254)
  email: string;

  /** @example Tasklane123! */
  @IsString()
  @MinLength(1, { message: 'Enter your password.' })
  @MaxLength(128)
  password: string;
}

/** There is no role here on purpose: new accounts are always members. */
export class RegisterDto {
  @Trim()
  @IsString()
  @MinLength(1, { message: 'Enter your full name.' })
  @MaxLength(100)
  name: string;

  @NormalizeEmail()
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(8, { message: 'Use at least 8 characters.' })
  @MaxLength(128, { message: 'Use at most 128 characters.' })
  password: string;
}
