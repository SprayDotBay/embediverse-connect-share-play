import React, { useEffect, useState, useCallback } from 'react';
import { Bell, X, Wifi, WifiOff, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useWebSocket } from '@/hooks/realtime/useWebSocket';
import { useAppStore } from '@/stores/appStore';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  deviceId?: string;
  persistent?: boolean;
  read?: boolean;
}

interface RealtimeNotificationsProps {
  maxNotifications?: number;
  autoRemoveDelay?: number;
  className?: string;
}

export const RealtimeNotifications: React.FC<RealtimeNotificationsProps> = ({
  maxNotifications = 5,
  autoRemoveDelay = 5000,
  className,
}) => {
  const { settings } = useAppStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { subscribe, isConnected } = useWebSocket(
    process.env.NODE_ENV === 'development' ? 'ws://localhost:8080' : null
  );

  // Add new notification
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    if (!settings.notifications) return;

    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev];
      return updated.slice(0, maxNotifications);
    });

    // Auto-remove non-persistent notifications
    if (!notification.persistent) {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, autoRemoveDelay);
    }

    // Show browser notification for important alerts
    if (notification.type === 'error' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
        });
      }
    }
  }, [settings.notifications, maxNotifications, autoRemoveDelay]);

  // Remove notification
  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Mark notification as read
  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Subscribe to WebSocket notifications
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe('notification', (payload) => {
      const notification = payload as Omit<Notification, 'id' | 'timestamp'>;
      addNotification(notification);
    });

    return unsubscribe;
  }, [isConnected, subscribe, addNotification]);

  // Connection status notifications
  useEffect(() => {
    if (isConnected) {
      addNotification({
        type: 'success',
        title: 'Real-time Connection',
        message: 'Connected to real-time updates',
      });
    } else {
      addNotification({
        type: 'warning',
        title: 'Real-time Connection',
        message: 'Real-time updates disconnected',
      });
    }
  }, [isConnected, addNotification]);

  // Request notification permissions
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!settings.notifications || notifications.length === 0) {
    return null;
  }

  return (
    <div className={cn('fixed top-4 right-4 z-50', className)}>
      {/* Notification Bell */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsExpanded(!isExpanded)}
        className="mb-2 relative"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Connection Status Indicator */}
      <div className="flex items-center gap-2 mb-2">
        <div className={cn(
          'w-2 h-2 rounded-full',
          isConnected ? 'bg-green-500 animate-pulse-gentle' : 'bg-red-500'
        )} />
        <span className="text-xs text-muted-foreground">
          {isConnected ? 'Live' : 'Offline'}
        </span>
      </div>

      {/* Notifications Panel */}
      {isExpanded && (
        <Card className="w-80 max-h-96 overflow-hidden shadow-lg">
          <CardContent className="p-0">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="font-semibold text-sm">Notifications</h3>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearAll} className="text-xs">
                    Clear All
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsExpanded(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'p-3 border-b last:border-b-0 cursor-pointer hover:bg-muted/50 transition-colors',
                    !notification.read && 'bg-muted/20'
                  )}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-2">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-sm text-foreground truncate">
                          {notification.title}
                        </h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(notification.id);
                          }}
                          className="h-4 w-4 p-0 opacity-50 hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">
                          {notification.timestamp.toLocaleTimeString()}
                        </span>
                        {notification.deviceId && (
                          <Badge variant="outline" className="text-xs">
                            {notification.deviceId}
                          </Badge>
                        )}
                        {!notification.read && (
                          <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};