import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../constants/theme';
import { FormFeedback } from '../types';

interface FeedbackBannerProps {
  feedback: FormFeedback | null;
  guidanceMessage?: string;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  feedback,
  guidanceMessage = 'Align body in frame',
}) => {
  const getBannerStyle = () => {
    if (!feedback) {
      return {
        bg: 'rgba(255, 255, 255, 0.92)',
        textColor: Colors.text,
        indicatorColor: Colors.skyBlue,
      };
    }

    switch (feedback.category) {
      case 'positive':
        return {
          bg: Colors.mintGreen,
          textColor: '#1A4D20',
          indicatorColor: '#34A853',
        };
      case 'correction':
        return {
          bg: Colors.softPink,
          textColor: '#541A32',
          indicatorColor: '#D9436D',
        };
      case 'positioning':
        return {
          bg: Colors.softPeach,
          textColor: '#593010',
          indicatorColor: '#E67A2E',
        };
      default:
        return {
          bg: Colors.lavender,
          textColor: '#2E2859',
          indicatorColor: '#796BE6',
        };
    }
  };

  const styleConfig = getBannerStyle();
  const displayMessage = feedback ? feedback.message : guidanceMessage;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: styleConfig.bg },
        Shadows.card,
      ]}
    >
      <View
        style={[styles.indicatorDot, { backgroundColor: styleConfig.indicatorColor }]}
      />
      <Text
        style={[styles.messageText, { color: styleConfig.textColor }]}
        numberOfLines={2}
      >
        {displayMessage}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  indicatorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  messageText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});
