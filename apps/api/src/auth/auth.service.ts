import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUserData } from './auth.decorators';
import { LoginDto, RegisterDto } from './dto/auth.dto';

const publicFields = { id: true, email: true, name: true, role: true } as const;

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto): Promise<CurrentUserData> {
    try {
      return await this.prisma.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash: await hash(dto.password),
        },
        select: publicFields,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const message = 'An account with this email already exists.';
        throw new ConflictException({ message, errors: { email: [message] } });
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<CurrentUserData> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    // Verify a hash even for unknown emails so timing doesn't reveal who has an account.
    const passwordHash = user?.passwordHash ?? (await this.getDummyHash());
    const matches = await verify(passwordHash, dto.password);
    if (!user || !matches) {
      throw new UnauthorizedException(
        'Email or password is incorrect. Check both and try again.',
      );
    }
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }

  private getDummyHash() {
    return (this.dummyHash ??= hash('not-a-real-password'));
  }
}
