import { io } from "socket.io-client";
import { getToken } from "./api";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3005";

export function createSocket() {
  return io(SOCKET_URL, {
    auth: {
      token: getToken()
    }
  });
}
