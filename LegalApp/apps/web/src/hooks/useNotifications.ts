"use client";

import { useEffect, useRef, useCallback } from "react";
import * as signalR from "@microsoft/signalr";
import { useAuthStore } from "@/store";
import { useNotificationStore } from "@/store";
import type { Notification } from "@/types";

const HUB_URL =
  process.env.NEXT_PUBLIC_NOTIFICATION_HUB_URL ??
  "http://localhost:8086/hubs/notifications";

// ─── Incoming message shapes from SignalR hub ─────────────────────────────────

interface CaseEventMessage {
  eventType: string;
  caseId: string;
  payload: Record<string, unknown>;
  tenantId: string;
  timestamp: string;
}

interface EvidenceEventMessage {
  eventType: string;
  evidenceId: string;
  fileName: string;
  severity: "critical" | "high" | "medium" | "low";
  finding: string;
  tenantId: string;
  timestamp: string;
}

interface AiInsightMessage {
  insightId: string;
  summary: string;
  linkedCaseId?: string;
  linkedEvidenceId?: string;
  confidence: number;
  timestamp: string;
}

interface ComplianceEventMessage {
  eventType: string;
  frameworkType: string;
  controlId: string;
  severity: "critical" | "high" | "medium" | "low";
  finding: string;
  tenantId: string;
  timestamp: string;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useNotifications() {
  const { token, isAuthenticated } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const subscribedCasesRef = useRef<Set<string>>(new Set());

  const buildNotification = (
    partial: Omit<Notification, "id" | "read" | "createdAt">
  ): Notification => ({
    ...partial,
    id: crypto.randomUUID(),
    read: false,
    createdAt: new Date().toISOString(),
  });

  const handleCaseEvent = useCallback(
    (msg: CaseEventMessage) => {
      addNotification(
        buildNotification({
          type: "hearing_reminder",
          title: `Case update: ${msg.eventType}`,
          message: `Case ${msg.caseId} — ${msg.eventType.replace(/_/g, " ")}`,
          priority: "medium",
          linkedCaseId: msg.caseId,
        })
      );
    },
    [addNotification]
  );

  const handleEvidenceEvent = useCallback(
    (msg: EvidenceEventMessage) => {
      const isTampering = msg.eventType === "EvidenceTamperingDetectedEvent";
      addNotification(
        buildNotification({
          type: isTampering ? "critical_finding" : "evidence_alert",
          title: isTampering
            ? `TAMPERING DETECTED: ${msg.fileName}`
            : `Evidence update: ${msg.fileName}`,
          message: msg.finding || `${msg.eventType} for ${msg.fileName}`,
          priority: isTampering ? "critical" : msg.severity,
        })
      );
    },
    [addNotification]
  );

  const handleAiInsight = useCallback(
    (msg: AiInsightMessage) => {
      addNotification(
        buildNotification({
          type: "ai_insight",
          title: "New AI Insight",
          message: msg.summary,
          priority: msg.confidence >= 0.85 ? "high" : "medium",
          linkedCaseId: msg.linkedCaseId,
        })
      );
    },
    [addNotification]
  );

  const handleComplianceEvent = useCallback(
    (msg: ComplianceEventMessage) => {
      addNotification(
        buildNotification({
          type: "compliance_breach",
          title: `${msg.frameworkType} compliance: ${msg.controlId}`,
          message: msg.finding,
          priority: msg.severity,
        })
      );
    },
    [addNotification]
  );

  // Subscribe to a case-scoped SignalR group so the server pushes case events
  const subscribeToCase = useCallback((caseId: string) => {
    const conn = connectionRef.current;
    if (!conn || conn.state !== signalR.HubConnectionState.Connected) return;
    if (subscribedCasesRef.current.has(caseId)) return;

    conn
      .invoke("SubscribeToCase", caseId)
      .then(() => subscribedCasesRef.current.add(caseId))
      .catch(() => {/* hub will retry on reconnect */});
  }, []);

  const unsubscribeFromCase = useCallback((caseId: string) => {
    const conn = connectionRef.current;
    if (!conn || conn.state !== signalR.HubConnectionState.Connected) return;

    conn
      .invoke("UnsubscribeFromCase", caseId)
      .then(() => subscribedCasesRef.current.delete(caseId))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        // JWT can't be set as Authorization header on WebSocket upgrade;
        // the hub reads it from the query string instead.
        accessTokenFactory: () => token,
        transport:
          signalR.HttpTransportType.WebSockets |
          signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (ctx) => {
          // Exponential backoff capped at 30 s
          const delay = Math.min(1000 * 2 ** ctx.previousRetryCount, 30_000);
          return delay;
        },
      })
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on("ReceiveCaseEvent", handleCaseEvent);
    connection.on("ReceiveEvidenceEvent", handleEvidenceEvent);
    connection.on("ReceiveAiInsight", handleAiInsight);
    connection.on("ReceiveComplianceEvent", handleComplianceEvent);

    // Re-subscribe to cases after reconnection
    connection.onreconnected(() => {
      subscribedCasesRef.current.forEach((caseId) => {
        connection.invoke("SubscribeToCase", caseId).catch(() => {});
      });
    });

    connection.start().catch((err) => {
      console.warn("[SignalR] Initial connection failed:", err);
    });

    connectionRef.current = connection;

    return () => {
      connection.stop();
      connectionRef.current = null;
    };
  }, [
    isAuthenticated,
    token,
    handleCaseEvent,
    handleEvidenceEvent,
    handleAiInsight,
    handleComplianceEvent,
  ]);

  return { subscribeToCase, unsubscribeFromCase };
}
