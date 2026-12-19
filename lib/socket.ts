"use client";
import { io, Socket } from "socket.io-client";
import { API_URL } from "./api";

let socket: Socket | null = null;
let current = "";

export function getSocket(token: string): Socket {
  if (socket && current === token) return socket;
  socket?.disconnect();
  current = token;
  socket = io(API_URL, { auth: { token }, transports: ["websocket", "polling"] });
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
  current = "";
}

// Guests follow a single booking with its private tracking token.
export function trackSocket(bookingId: string, t: string): Socket {
  return io(API_URL, { auth: { track: bookingId, t }, transports: ["websocket", "polling"] });
}
