import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { ShoppingCart, CheckCircle } from 'lucide-react-native';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info';
  onDismiss: () => void;
  onActionPress?: () => void;
  actionText?: string;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type = 'success',
  onDismiss,
  onActionPress,
  actionText,
  duration = 3000,
}) => {
  const translateY = React.useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (visible) {
      // Slide in
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();

      // Auto dismiss if no action
      if (!actionText && duration > 0) {
        const timer = setTimeout(() => {
          hideToast();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      // Slide out
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const hideToast = () => {
    Animated.timing(translateY, {
      toValue: -100,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  };

  if (!visible) return null;

  const backgroundColor = type === 'success' ? '#F3BD55' : type === 'error' ? '#EF4444' : '#3B82F6';
  const textColor = type === 'success' ? '#000000' : '#FFFFFF';
  const iconColor = type === 'success' ? '#000000' : '#FFFFFF';

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.leftContent}>
          {type === 'success' && <CheckCircle size={20} color={iconColor} />}
          {type === 'info' && <ShoppingCart size={20} color={iconColor} />}
          <Text style={[styles.message, { color: textColor }]}>{message}</Text>
        </View>
        
        <View style={styles.actions}>
          {actionText && onActionPress && (
            <TouchableOpacity onPress={onActionPress} style={[styles.actionButton, type === 'success' && styles.actionButtonSuccess]}>
              <Text style={[styles.actionText, type === 'success' && styles.actionTextSuccess]}>{actionText}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={hideToast} style={styles.dismissButton}>
            <Text style={[styles.dismissText, { color: textColor }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  message: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
  },
  actionButtonSuccess: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionTextSuccess: {
    color: '#000000',
  },
  dismissButton: {
    padding: 4,
  },
  dismissText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default Toast;
