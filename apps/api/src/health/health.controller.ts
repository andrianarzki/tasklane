import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Connection } from 'mongoose';
import { Public } from '../auth/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    @InjectConnection() private readonly mongo: Connection,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check both databases' })
  async check() {
    const [postgres, mongodb] = await Promise.all([
      this.isUp(() => this.prisma.$queryRaw`SELECT 1`),
      this.isUp(() => this.mongo.db!.admin().ping()),
    ]);
    if (postgres && mongodb) return { status: 'ok' };
    const down = [!postgres && 'PostgreSQL', !mongodb && 'MongoDB'].filter(Boolean);
    throw new ServiceUnavailableException(`Not reachable: ${down.join(', ')}.`);
  }

  private async isUp(ping: () => PromiseLike<unknown>) {
    try {
      await ping();
      return true;
    } catch {
      return false;
    }
  }
}
