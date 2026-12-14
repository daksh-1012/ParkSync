import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from './api.js';

const socketOrigin = API_URL.replace(/\/api\/v1\/?$/, '');

export function createRealtimeSocket(token) {
  return io(socketOrigin, { autoConnect: false, auth: { token }, reconnection: true, reconnectionAttempts: Infinity });
}

export function useRealtimeRefresh(socket, callback) {
  const callbackRef = useRef(callback);
  useEffect(() => { callbackRef.current = callback; }, [callback]);
  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => callbackRef.current();
    const events = ['availability:updated', 'occupancy:updated', 'booking:status', 'payment:recorded'];
    events.forEach((event) => socket.on(event, refresh));
    return () => events.forEach((event) => socket.off(event, refresh));
  }, [socket]);
}

export function useFacilityRealtime(socket, facilityIds, callback) {
  const callbackRef = useRef(callback);
  const ids = [...new Set(facilityIds.filter(Boolean).map(String))];
  const idKey = ids.join(',');
  useEffect(() => { callbackRef.current = callback; }, [callback]);
  useEffect(() => {
    if (!socket || !ids.length) return undefined;
    const subscribe = () => ids.forEach((facilityId) => socket.emit('facility:subscribe', { facilityId }));
    const refresh = (payload = {}) => { if (!payload.facilityId || ids.includes(String(payload.facilityId))) callbackRef.current(payload); };
    const events = ['availability:updated', 'occupancy:updated', 'booking:status', 'payment:recorded'];
    socket.on('connect', subscribe);
    events.forEach((event) => socket.on(event, refresh));
    subscribe();
    return () => {
      socket.off('connect', subscribe);
      events.forEach((event) => socket.off(event, refresh));
      ids.forEach((facilityId) => socket.emit('facility:unsubscribe', { facilityId }));
    };
  }, [socket, idKey]);
}
