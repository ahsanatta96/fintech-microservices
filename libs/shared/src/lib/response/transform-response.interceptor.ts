import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { isApiResponse, successResponse } from './response.util';

@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<ReturnType<typeof successResponse>> {
    return next.handle().pipe(
      map((data) => {
        if (isApiResponse(data)) {
          return data;
        }

        return successResponse(data);
      }),
    );
  }
}
