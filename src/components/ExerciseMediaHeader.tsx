import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getMuscleColor } from '../utils/muscleColor';
import { Colors } from '../theme/colors';
import { Spacing } from '../theme/spacing';

// Safely attempt to load expo-video module so Metro / Expo Go environment falls back gracefully if module is unlinked
let ExpoVideoModule: typeof import('expo-video') | null = null;
try {
  ExpoVideoModule = require('expo-video');
} catch (e) {
  ExpoVideoModule = null;
}

interface Props {
  bodyPart: string;
  imageUrl?: string;
  videoUrl?: string;
  onClose: () => void;
}

const HEADER_HEIGHT = 220;

export function ExerciseMediaHeader({ bodyPart, imageUrl, videoUrl, onClose }: Props) {
  const backgroundColor = getMuscleColor(bodyPart);

  return (
    <View style={[styles.header, { backgroundColor }]}>
      {videoUrl && ExpoVideoModule ? (
        <VideoPlayerView videoUrl={videoUrl} ExpoVideo={ExpoVideoModule} />
      ) : imageUrl || videoUrl ? (
        <Image
          source={{ uri: imageUrl || videoUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      ) : null}

      <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={12}>
        <Ionicons name="close" size={22} color={Colors.text.inverse} />
      </Pressable>
    </View>
  );
}

function VideoPlayerView({
  videoUrl,
  ExpoVideo,
}: {
  videoUrl: string;
  ExpoVideo: typeof import('expo-video');
}) {
  const player = ExpoVideo.useVideoPlayer(videoUrl, (p) => {
    p.loop = true;
    p.play();
  });

  return (
    <ExpoVideo.VideoView
      style={StyleSheet.absoluteFill}
      player={player}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    height: HEADER_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: Spacing[6],
    right: Spacing[4],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
