import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model } from 'mongoose';
import { CurrentUserData } from '../auth/auth.decorators';
import { toPage } from '../common/pagination';
import { Env } from '../config/env';
import { ListEventsQuery, TrackEventDto } from './dto/event.dto';
import { TrackedEvent } from './event.schema';

const RETENTION_INDEX = 'retention';

@Injectable()
export class EventsService implements OnModuleInit {
  constructor(
    @InjectModel(TrackedEvent.name) private readonly events: Model<TrackedEvent>,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async onModuleInit() {
    await this.events.init();
    await this.applyRetention();
  }

  /** Stores a batch. Sending the same event again changes nothing. */
  async track(events: TrackEventDto[], user: CurrentUserData | null) {
    const receivedAt = new Date();
    const result = await this.events.bulkWrite(
      events.map((event) => ({
        updateOne: {
          filter: { eventId: event.eventId },
          update: {
            $setOnInsert: {
              name: event.name,
              page: event.page,
              sessionId: event.sessionId,
              properties: event.properties ?? {},
              occurredAt: new Date(event.occurredAt),
              // Identity comes from the session, never from the request body.
              user: user && { id: user.id, name: user.name, role: user.role },
              receivedAt,
            },
          },
          upsert: true,
        },
      })),
      { ordered: false },
    );
    const stored = result.upsertedCount;
    return { receivedAt, stored, duplicates: events.length - stored };
  }

  async list(query: ListEventsQuery) {
    const filter: QueryFilter<TrackedEvent> = {};
    if (query.name) filter.name = query.name;
    if (query.userId) filter['user.id'] = query.userId;
    if (query.from || query.to) {
      filter.receivedAt = {
        ...(query.from && { $gte: new Date(query.from) }),
        ...(query.to && { $lt: new Date(query.to) }),
      };
    }
    const [events, total] = await Promise.all([
      this.events
        .find(filter, { _id: 0 })
        .sort({ receivedAt: -1, _id: -1 })
        .skip((query.page - 1) * query.limit)
        .limit(query.limit)
        .lean(),
      this.events.countDocuments(filter),
    ]);
    return toPage(events, total, query);
  }

  /** Reads the event back from MongoDB, which is what proves it was stored. */
  async get(eventId: string) {
    const event = await this.events.findOne({ eventId }, { _id: 0 }).lean();
    if (!event) throw new NotFoundException('This event was not found.');
    return event;
  }

  /** Updates the TTL index when EVENT_RETENTION_DAYS changes. */
  private async applyRetention() {
    const seconds = this.config.get('EVENT_RETENTION_DAYS', { infer: true }) * 86_400;
    const existing = (await this.events.collection.indexes()).find(
      (index) => index.name === RETENTION_INDEX,
    );
    if (existing?.expireAfterSeconds === seconds) return;
    if (existing) await this.events.collection.dropIndex(RETENTION_INDEX);
    await this.events.collection.createIndex(
      { receivedAt: 1 },
      { name: RETENTION_INDEX, expireAfterSeconds: seconds },
    );
  }
}
