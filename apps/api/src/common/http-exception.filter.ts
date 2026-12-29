import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorBody {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
  path: string;
}

/** body-parser and similar middleware throw plain errors that carry a status. */
function clientErrorStatus(exception: unknown): number | undefined {
  const status = (exception as { status?: unknown } | null)?.status;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}

/** Gives every error the same shape and never leaks internals to the client. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    if (response.headersSent) return;

    const body: ErrorBody = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Something went wrong on our side. Try again.',
      path: request.path,
    };

    if (exception instanceof HttpException) {
      const payload = exception.getResponse();
      body.statusCode = exception.getStatus();
      body.message = exception.message;
      if (typeof payload === 'object') {
        const { message, errors } = payload as Partial<ErrorBody>;
        if (typeof message === 'string') body.message = message;
        if (errors) body.errors = errors;
      }
    } else {
      const status = clientErrorStatus(exception);
      if (status) {
        body.statusCode = status;
        body.message = status === 413 ? 'The request is too large.' : 'Invalid request.';
      } else {
        this.logger.error(
          `${request.method} ${request.path}`,
          exception instanceof Error ? exception.stack : String(exception),
        );
      }
    }

    response.status(body.statusCode).json(body);
  }
}
