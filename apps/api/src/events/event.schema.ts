import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Role } from '@prisma/client';
import { Schema as MongooseSchema } from 'mongoose';
import { EventName } from './event-names';

/** Copied at the time of the event, so history stays correct if a role changes later. */
export interface EventUser {
  id: string;
  name: string;
  role: Role;
}

@Schema({ collection: 'events', versionKey: false })
export class TrackedEvent {
  /** Created in the browser. The unique index makes retries safe. */
  @Prop({ required: true, unique: true })
  eventId: string;

  @Prop({ required: true, type: String })
  name: EventName;

  @Prop({ required: true })
  page: string;

  @Prop({ required: true })
  sessionId: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: null })
  user: EventUser | null;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  properties: Record<string, unknown>;

  /** Browser clock. Useful for ordering, but it can be wrong. */
  @Prop({ required: true })
  occurredAt: Date;

  /** Server clock. Used for filtering, sorting and retention. */
  @Prop({ required: true })
  receivedAt: Date;
}

export const TrackedEventSchema = SchemaFactory.createForClass(TrackedEvent);
// Mongoose drops empty objects by default; events without properties keep `{}`.
TrackedEventSchema.set('minimize', false);
TrackedEventSchema.index({ receivedAt: -1, _id: -1 });
TrackedEventSchema.index({ name: 1, receivedAt: -1 });
TrackedEventSchema.index({ 'user.id': 1, receivedAt: -1 });
