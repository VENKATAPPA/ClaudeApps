import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { useState, useCallback } from 'react';

let sharedConnection: HubConnection | null = null;

export function useSignalR() {
  const [connection, setConnection] = useState<HubConnection | null>(sharedConnection);

  const startConnection = useCallback(async () => {
    if (sharedConnection?.state === 'Connected') {
      setConnection(sharedConnection);
      return;
    }

    const hubUrl = import.meta.env.VITE_SIGNALR_URL ?? 'http://localhost:5000';
    const conn = new HubConnectionBuilder()
      .withUrl(`${hubUrl}/hubs/monitoring`, {
        accessTokenFactory: () => localStorage.getItem('sc_token') ?? '',
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    try {
      await conn.start();
      sharedConnection = conn;
      setConnection(conn);
      console.info('[SignalR] Connected to monitoring hub');
    } catch (err) {
      console.warn('[SignalR] Connection failed:', err);
    }

    conn.onreconnected(() => {
      sharedConnection = conn;
      setConnection(conn);
    });
  }, []);

  return { connection, startConnection };
}
