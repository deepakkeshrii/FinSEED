"use client";

import { useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import type { OrderFillEvent, PriceTickEvent } from "@finseed/shared-types";
import { getAccessTokenForSocket } from "./api-client";

const SOCKET_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

/**
 * One socket per mount, subscribed to RealtimeGateway's price ticks and order fills
 * (ARCHITECTURE.md §3). `onTick`/`onFill` are read through refs so passing a fresh closure each
 * render doesn't reconnect the socket — only a change to the actual `symbols` list does.
 * Ticks and fills are never claimed as LIVE; see each payload's own `provenance`.
 */
export function useRealtimeSocket(
  symbols: string[],
  onTick: (event: PriceTickEvent) => void,
  onFill: (event: OrderFillEvent) => void,
) {
  const onTickRef = useRef(onTick);
  const onFillRef = useRef(onFill);
  useEffect(() => {
    onTickRef.current = onTick;
    onFillRef.current = onFill;
  });

  const symbolsKey = symbols.join(",");

  useEffect(() => {
    const socket: Socket = io(SOCKET_BASE, { auth: { token: getAccessTokenForSocket() } });
    socket.on("price-tick", (event: PriceTickEvent) => onTickRef.current(event));
    socket.on("order-fill", (event: OrderFillEvent) => onFillRef.current(event));
    for (const symbol of symbolsKey ? symbolsKey.split(",") : []) {
      socket.emit("subscribe", { symbol });
    }
    return () => {
      socket.disconnect();
    };
  }, [symbolsKey]);
}
