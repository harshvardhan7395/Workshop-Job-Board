import { Injectable } from '@angular/core';
import { Observable, fromEvent } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket = io('http://localhost:3000');

  on<T>(event: string): Observable<T> {
    return fromEvent<T>(this.socket as any, event);
  }
}
