import { IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/validation';

export class CommentDto {
  @Trim()
  @IsString()
  @MinLength(1, { message: 'Write a comment first.' })
  @MaxLength(2000, { message: 'Use at most 2,000 characters.' })
  body: string;
}
