import { useEffect, useCallback, useRef, useState } from 'react';
import { connect, MqttClient, IClientOptions } from 'mqtt';
import { useDebounce } from '@/hooks/optimized/useDebounce';
import { toast } from '@/hooks/use-toast';

export interface MqttMessage {
  topic: string;
  payload: string | Buffer;
  qos: 0 | 1 | 2;
  retain: boolean;
  timestamp: number;
}

export interface MqttSubscription {
  topic: string;
  qos: 0 | 1 | 2;
  callback: (message: MqttMessage) => void;
}

export interface MqttClientState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  reconnectCount: number;
  lastMessage: MqttMessage | null;
}

export interface MqttClientOptions extends IClientOptions {
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
  messageQueueSize?: number;
  enablePersistence?: boolean;
}

export const useMqttClient = (brokerUrl?: string, options: MqttClientOptions = {}) => {
  const clientRef = useRef<MqttClient | null>(null);
  const subscriptionsRef = useRef<Map<string, MqttSubscription>>(new Map());
  const messageQueueRef = useRef<MqttMessage[]>([]);
  
  const [state, setState] = useState<MqttClientState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    reconnectCount: 0,
    lastMessage: null,
  });

  const debouncedError = useDebounce(state.error, 1000);

  const {
    autoReconnect = true,
    maxReconnectAttempts = 5,
    messageQueueSize = 100,
    enablePersistence = true,
    ...mqttOptions
  } = options;

  // Connect to MQTT broker
  const connectMqtt = useCallback(async (url?: string) => {
    const targetUrl = url || brokerUrl;
    if (!targetUrl) {
      setState(prev => ({ ...prev, error: 'No broker URL provided' }));
      return false;
    }

    try {
      setState(prev => ({ ...prev, isConnecting: true, error: null }));
      
      const client = connect(targetUrl, {
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: autoReconnect ? 1000 : 0,
        ...mqttOptions,
      });

      clientRef.current = client;

      client.on('connect', () => {
        setState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          error: null,
          reconnectCount: 0,
        }));

        // Resubscribe to all topics
        subscriptionsRef.current.forEach((subscription, topic) => {
          client.subscribe(topic, { qos: subscription.qos });
        });

        toast({
          title: "MQTT Connected",
          description: `Connected to ${targetUrl}`,
        });
      });

      client.on('error', (error) => {
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
          error: error.message,
        }));
      });

      client.on('close', () => {
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
        }));
      });

      client.on('reconnect', () => {
        setState(prev => ({
          ...prev,
          isConnecting: true,
          reconnectCount: prev.reconnectCount + 1,
        }));
      });

      client.on('message', (topic, payload, packet) => {
        const message: MqttMessage = {
          topic,
          payload,
          qos: packet.qos as 0 | 1 | 2,
          retain: packet.retain,
          timestamp: Date.now(),
        };

        // Add to message queue
        messageQueueRef.current.unshift(message);
        if (messageQueueRef.current.length > messageQueueSize) {
          messageQueueRef.current = messageQueueRef.current.slice(0, messageQueueSize);
        }

        setState(prev => ({ ...prev, lastMessage: message }));

        // Call subscription callback
        const subscription = subscriptionsRef.current.get(topic);
        if (subscription) {
          subscription.callback(message);
        }

        // Handle wildcard subscriptions
        subscriptionsRef.current.forEach((sub, subTopic) => {
          if (subTopic.includes('+') || subTopic.includes('#')) {
            if (matchTopic(subTopic, topic)) {
              sub.callback(message);
            }
          }
        });
      });

      return true;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }));
      return false;
    }
  }, [brokerUrl, mqttOptions, autoReconnect]);

  // Disconnect from MQTT broker
  const disconnect = useCallback(async () => {
    if (clientRef.current) {
      try {
        await clientRef.current.endAsync();
        clientRef.current = null;
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
        }));
        return true;
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Disconnect failed',
        }));
        return false;
      }
    }
    return true;
  }, []);

  // Subscribe to a topic
  const subscribe = useCallback((
    topic: string,
    callback: (message: MqttMessage) => void,
    qos: 0 | 1 | 2 = 0
  ) => {
    const subscription: MqttSubscription = { topic, qos, callback };
    subscriptionsRef.current.set(topic, subscription);

    if (clientRef.current && state.isConnected) {
      clientRef.current.subscribe(topic, { qos });
    }

    return () => {
      subscriptionsRef.current.delete(topic);
      if (clientRef.current && state.isConnected) {
        clientRef.current.unsubscribe(topic);
      }
    };
  }, [state.isConnected]);

  // Publish a message
  const publish = useCallback(async (
    topic: string,
    message: string | Buffer,
    options: { qos?: 0 | 1 | 2; retain?: boolean } = {}
  ) => {
    if (!clientRef.current || !state.isConnected) {
      setState(prev => ({ ...prev, error: 'Not connected to broker' }));
      return false;
    }

    try {
      await clientRef.current.publishAsync(topic, message, options);
      return true;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Publish failed',
      }));
      return false;
    }
  }, [state.isConnected]);

  // Get message history
  const getMessageHistory = useCallback(() => {
    return [...messageQueueRef.current];
  }, []);

  // Clear message history
  const clearMessageHistory = useCallback(() => {
    messageQueueRef.current = [];
  }, []);

  // Utility function to match MQTT topic patterns
  const matchTopic = (pattern: string, topic: string): boolean => {
    const patternParts = pattern.split('/');
    const topicParts = topic.split('/');

    if (pattern.endsWith('#')) {
      const basePattern = patternParts.slice(0, -1);
      const baseTopic = topicParts.slice(0, basePattern.length);
      return basePattern.every((part, index) => part === '+' || part === baseTopic[index]);
    }

    if (patternParts.length !== topicParts.length) {
      return false;
    }

    return patternParts.every((part, index) => 
      part === '+' || part === topicParts[index]
    );
  };

  // Show error toast when error changes
  useEffect(() => {
    if (debouncedError) {
      toast({
        title: "MQTT Error",
        description: debouncedError,
        variant: "destructive",
      });
    }
  }, [debouncedError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (clientRef.current) {
        clientRef.current.end();
      }
    };
  }, []);

  return {
    ...state,
    connect: connectMqtt,
    disconnect,
    subscribe,
    publish,
    getMessageHistory,
    clearMessageHistory,
  };
};