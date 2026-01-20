// Loading component
import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  Modal,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Theme } from '../constants/theme';

interface LoadingProps {
  visible: boolean;
  message?: string;
  overlay?: boolean;
  style?: ViewStyle;
}

export const Loading: React.FC<LoadingProps> = ({
  visible,
  message = 'Memuat...',
  overlay = false,
  style,
}) => {
  if (!visible) return null;

  const content = (
    <View style={[styles.container, overlay && styles.overlayContainer, style]}>
      <View style={styles.contentBox}>
        <ActivityIndicator 
          size="large" 
          color={Theme.colors.primary}
        />
        <Text style={styles.message}>
          {message}
        </Text>
      </View>
    </View>
  );

  if (overlay) {
    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
      >
        {content}
      </Modal>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Theme.colors.modalBackground,
  },
  contentBox: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    minWidth: 200,
    ...Theme.shadows.large,
  },
  message: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.dark,
    marginTop: Theme.spacing.md,
    textAlign: 'center',
  },
});