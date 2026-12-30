import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useWebSocket } from './useWebSocket';
import { toast } from '@/hooks/use-toast';

export interface AdvancedWebSocketMessage {
  id: string;
  type: string;
  payload: unknown;
  timestamp: number;
  sender?: string;
  broadcast?: boolean;
}

export interface UserPresence {
  userId: string;
  username: string;
  cursor?: { x: number; y: number };
  activeComponent?: string;
  color: string;
  lastSeen: number;
}

export interface CollaborationState {
  users: Map<string, UserPresence>;
  sharedData: Map<string, unknown>;
  lockStatus: Map<string, string>; // resource -> userId
}

export interface AdvancedWebSocketOptions {
  enableCompression?: boolean;
  enableBinaryData?: boolean;
  enableCollaboration?: boolean;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  messageBuffer?: boolean;
  fallbackToPolling?: boolean;
}

export const useAdvancedWebSocket = (
  url?: string,
  options: AdvancedWebSocketOptions = {}
) => {
  const socketRef = useRef<Socket | null>(null);
  const fallbackWebSocket = useWebSocket(url, {
    reconnectAttempts: options.maxReconnectAttempts || 5,
    heartbeatInterval: options.heartbeatInterval || 30000,
  });

  const [useSocketIO, setUseSocketIO] = useState(true);
  const [messageBuffer, setMessageBuffer] = useState<AdvancedWebSocketMessage[]>([]);
  const [collaboration, setCollaboration] = useState<CollaborationState>({
    users: new Map(),
    sharedData: new Map(),
    lockStatus: new Map(),
  });

  const {
    enableCompression = true,
    enableBinaryData = false,
    enableCollaboration = false,
    messageBuffer: enableMessageBuffer = true,
    fallbackToPolling = true,
  } = options;

  // Initialize Socket.IO connection
  const connectSocketIO = useCallback(async (targetUrl: string) => {
    try {
      const socket = io(targetUrl, {
        transports: fallbackToPolling ? ['websocket', 'polling'] : ['websocket'],
        timeout: 5000,
        forceNew: true,
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('Socket.IO connected');
        setUseSocketIO(true);
      });

      socket.on('disconnect', () => {
        console.log('Socket.IO disconnected');
      });

      socket.on('connect_error', (error) => {
        console.warn('Socket.IO connection failed, falling back to WebSocket:', error);
        setUseSocketIO(false);
        socket.disconnect();
      });

      // Handle advanced messages
      socket.on('advanced_message', (data: AdvancedWebSocketMessage) => {
        handleAdvancedMessage(data);
      });

      // Handle collaboration events
      if (enableCollaboration) {
        socket.on('user_joined', (user: UserPresence) => {
          setCollaboration(prev => ({
            ...prev,
            users: new Map(prev.users).set(user.userId, user),
          }));
        });

        socket.on('user_left', (userId: string) => {
          setCollaboration(prev => {
            const newUsers = new Map(prev.users);
            newUsers.delete(userId);
            return { ...prev, users: newUsers };
          });
        });

        socket.on('cursor_update', ({ userId, cursor }: { userId: string; cursor: { x: number; y: number } }) => {
          setCollaboration(prev => {
            const newUsers = new Map(prev.users);
            const user = newUsers.get(userId);
            if (user) {
              newUsers.set(userId, { ...user, cursor, lastSeen: Date.now() });
            }
            return { ...prev, users: newUsers };
          });
        });

        socket.on('resource_locked', ({ resource, userId }: { resource: string; userId: string }) => {
          setCollaboration(prev => ({
            ...prev,
            lockStatus: new Map(prev.lockStatus).set(resource, userId),
          }));
        });

        socket.on('resource_unlocked', (resource: string) => {
          setCollaboration(prev => {
            const newLockStatus = new Map(prev.lockStatus);
            newLockStatus.delete(resource);
            return { ...prev, lockStatus: newLockStatus };
          });
        });
      }

      return true;
    } catch (error) {
      console.error('Socket.IO connection failed:', error);
      setUseSocketIO(false);
      return false;
    }
  }, [enableCompression, enableBinaryData, enableCollaboration, fallbackToPolling]);

  // Handle advanced messages
  const handleAdvancedMessage = useCallback((message: AdvancedWebSocketMessage) => {
    if (enableMessageBuffer) {
      setMessageBuffer(prev => [message, ...prev.slice(0, 99)]); // Keep last 100 messages
    }

    // Handle different message types
    switch (message.type) {
      case 'device_update':
        // Handle device status updates
        break;
      case 'data_stream':
        // Handle real-time data streaming
        break;
      case 'collaboration_sync':
        // Handle collaboration data
        if (enableCollaboration) {
          const { key, value } = message.payload as { key: string; value: unknown };
          setCollaboration(prev => ({
            ...prev,
            sharedData: new Map(prev.sharedData).set(key, value),
          }));
        }
        break;
      case 'system_notification': {
        // Handle system notifications
        const { title, description, variant } = message.payload as {
          title: string;
          description: string;
          variant?: 'default' | 'destructive';
        };
        toast({ title, description, variant });
        break;
      }
    }
  }, [enableMessageBuffer, enableCollaboration]);

  // Send advanced message
  const sendAdvancedMessage = useCallback(async (
    type: string,
    payload: unknown,
    options: { broadcast?: boolean; target?: string } = {}
  ) => {
    const message: AdvancedWebSocketMessage = {
      id: crypto.randomUUID(),
      type,
      payload,
      timestamp: Date.now(),
      broadcast: options.broadcast,
    };

    if (useSocketIO && socketRef.current?.connected) {
      socketRef.current.emit('advanced_message', message, options.target);
      return true;
    } else {
      return fallbackWebSocket.sendMessage(type, payload);
    }
  }, [useSocketIO, fallbackWebSocket]);

  // Collaboration functions
  const updateCursor = useCallback((x: number, y: number) => {
    if (enableCollaboration && useSocketIO && socketRef.current?.connected) {
      socketRef.current.emit('cursor_update', { x, y });
    }
  }, [enableCollaboration, useSocketIO]);

  const lockResource = useCallback(async (resource: string) => {
    if (enableCollaboration && useSocketIO && socketRef.current?.connected) {
      return new Promise<boolean>((resolve) => {
        socketRef.current!.emit('lock_resource', resource, (success: boolean) => {
          resolve(success);
        });
      });
    }
    return false;
  }, [enableCollaboration, useSocketIO]);

  const unlockResource = useCallback((resource: string) => {
    if (enableCollaboration && useSocketIO && socketRef.current?.connected) {
      socketRef.current.emit('unlock_resource', resource);
    }
  }, [enableCollaboration, useSocketIO]);

  const syncSharedData = useCallback((key: string, value: unknown) => {
    if (enableCollaboration) {
      sendAdvancedMessage('collaboration_sync', { key, value }, { broadcast: true });
    }
  }, [enableCollaboration, sendAdvancedMessage]);

  // Connection management
  const connect = useCallback(async (targetUrl?: string) => {
    const connectUrl = targetUrl || url;
    if (!connectUrl) return false;

    // Try Socket.IO first, fallback to WebSocket
    const socketIOSuccess = await connectSocketIO(connectUrl);
    if (!socketIOSuccess) {
      return fallbackWebSocket.connect();
    }
    return true;
  }, [url, connectSocketIO, fallbackWebSocket]);

  const disconnect = useCallback(async () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    return fallbackWebSocket.disconnect();
  }, [fallbackWebSocket]);

  // Subscribe with advanced filtering
  const subscribe = useCallback((
    type: string,
    callback: (payload: unknown) => void,
    filter?: (message: AdvancedWebSocketMessage) => boolean
  ) => {
    if (useSocketIO && socketRef.current) {
      const handler = (message: AdvancedWebSocketMessage) => {
        if (message.type === type && (!filter || filter(message))) {
          callback(message.payload);
        }
      };
      socketRef.current.on('advanced_message', handler);
      return () => {
        socketRef.current?.off('advanced_message', handler);
      };
    } else {
      return fallbackWebSocket.subscribe(type, callback);
    }
  }, [useSocketIO, fallbackWebSocket]);

  // Get current state
  const getState = () => {
    if (useSocketIO && socketRef.current) {
      return {
        isConnected: socketRef.current.connected,
        isConnecting: false, // Socket.IO doesn't expose connecting state
        protocol: 'socket.io',
        messageBuffer: enableMessageBuffer ? messageBuffer : undefined,
        collaboration: enableCollaboration ? collaboration : undefined,
      };
    } else {
      return {
        ...fallbackWebSocket,
        protocol: 'websocket',
        messageBuffer: enableMessageBuffer ? messageBuffer : undefined,
        collaboration: enableCollaboration ? collaboration : undefined,
      };
    }
  };

  // Auto-connect when URL is provided
  useEffect(() => {
    if (url) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [url]);

  return {
    ...getState(),
    connect,
    disconnect,
    sendMessage: sendAdvancedMessage,
    subscribe,
    updateCursor,
    lockResource,
    unlockResource,
    syncSharedData,
    clearMessageBuffer: () => setMessageBuffer([]),
  };
};