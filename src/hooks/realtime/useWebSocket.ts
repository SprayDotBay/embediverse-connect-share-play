import { useState, useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '@/stores/appStore';

export interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: string;
}

export interface WebSocketOptions {
  reconnectAttempts?: number;
  reconnectDelay?: number;
  heartbeatInterval?: number;
  protocols?: string[];
}

export interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  lastMessage: WebSocketMessage | null;
  connectionAttempt: number;
}

const defaultOptions: Required<WebSocketOptions> = {
  reconnectAttempts: 5,
  reconnectDelay: 3000,
  heartbeatInterval: 30000,
  protocols: [],
};

export const useWebSocket = (
  url: string | null,
  options: WebSocketOptions = {}
) => {
  const { setError } = useAppStore();
  const optionsRef = useRef({ ...defaultOptions, ...options });
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const heartbeatTimeoutRef = useRef<NodeJS.Timeout>();
  const messageListenersRef = useRef<Map<string, ((payload: unknown) => void)[]>>(new Map());

  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    lastMessage: null,
    connectionAttempt: 0,
  });

  // Setup heartbeat
  const setupHeartbeat = useCallback(() => {
    const { heartbeatInterval } = optionsRef.current;
    
    if (heartbeatTimeoutRef.current) {
      clearTimeout(heartbeatTimeoutRef.current);
    }

    heartbeatTimeoutRef.current = setTimeout(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }));
        setupHeartbeat();
      }
    }, heartbeatInterval);
  }, []);

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (!url || wsRef.current?.readyState === WebSocket.CONNECTING) return;

    setState(prev => ({ 
      ...prev, 
      isConnecting: true, 
      error: null,
      connectionAttempt: prev.connectionAttempt + 1 
    }));

    try {
      const { protocols } = optionsRef.current;
      wsRef.current = new WebSocket(url, protocols.length ? protocols : undefined);

      wsRef.current.onopen = () => {
        setState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          error: null,
          connectionAttempt: 0,
        }));
        setupHeartbeat();
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          setState(prev => ({ ...prev, lastMessage: message }));

          // Handle pong response
          if (message.type === 'pong') {
            return;
          }

          // Notify listeners
          const listeners = messageListenersRef.current.get(message.type) || [];
          listeners.forEach(listener => listener(message.payload));
          
          // Notify global listeners
          const globalListeners = messageListenersRef.current.get('*') || [];
          globalListeners.forEach(listener => listener(message));
          
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onerror = (error) => {
        const errorMessage = 'WebSocket connection error';
        setState(prev => ({ 
          ...prev, 
          error: errorMessage,
          isConnecting: false 
        }));
        setError(errorMessage);
      };

      wsRef.current.onclose = (event) => {
        setState(prev => ({ 
          ...prev, 
          isConnected: false, 
          isConnecting: false 
        }));

        if (heartbeatTimeoutRef.current) {
          clearTimeout(heartbeatTimeoutRef.current);
        }

        // Attempt reconnection if not closed intentionally
        if (!event.wasClean && state.connectionAttempt < optionsRef.current.reconnectAttempts) {
          const delay = optionsRef.current.reconnectDelay * Math.pow(2, state.connectionAttempt);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create WebSocket connection';
      setState(prev => ({ 
        ...prev, 
        error: errorMessage,
        isConnecting: false 
      }));
      setError(errorMessage);
    }
  }, [url, state.connectionAttempt, setError, setupHeartbeat]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (heartbeatTimeoutRef.current) {
      clearTimeout(heartbeatTimeoutRef.current);
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }

    setState({
      isConnected: false,
      isConnecting: false,
      error: null,
      lastMessage: null,
      connectionAttempt: 0,
    });
  }, []);

  // Send message
  const sendMessage = useCallback((type: string, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message: WebSocketMessage = {
        type,
        payload,
        timestamp: new Date().toISOString(),
      };
      
      wsRef.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  // Subscribe to message types
  const subscribe = useCallback((type: string, callback: (payload: unknown) => void) => {
    const listeners = messageListenersRef.current.get(type) || [];
    listeners.push(callback);
    messageListenersRef.current.set(type, listeners);

    // Return unsubscribe function
    return () => {
      const currentListeners = messageListenersRef.current.get(type) || [];
      const filtered = currentListeners.filter(listener => listener !== callback);
      
      if (filtered.length === 0) {
        messageListenersRef.current.delete(type);
      } else {
        messageListenersRef.current.set(type, filtered);
      }
    };
  }, []);

  // Auto-connect when URL changes
  useEffect(() => {
    if (url) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [url, connect, disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    sendMessage,
    subscribe,
  };
};