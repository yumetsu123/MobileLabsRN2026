import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Directions, Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureType, useGame } from '../../context/GameContext';

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

export default function GameScreen() {
  const { score, register } = useGame();
  const { width } = useWindowDimensions();
  const [message, setMessage] = useState('Спробуй різні жести!');

  const maxX = width / 2 - 80;
  const maxY = 220;

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const pulse = useSharedValue(1);

  const award = (type: GestureType, points: number, text: string) => {
    register(type, points);
    setMessage(text);
    pulse.value = withSequence(
      withTiming(1.12, { duration: 80 }),
      withTiming(1, { duration: 120 })
    );
  };

  const singleTap = Gesture.Tap()
    .runOnJS(true)
    .numberOfTaps(1)
    .onEnd((_e, success) => {
      if (success) award('tap', 1, 'Клік! +1');
    });

  const doubleTap = Gesture.Tap()
    .runOnJS(true)
    .numberOfTaps(2)
    .onEnd((_e, success) => {
      if (success) award('double', 2, 'Подвійний клік! +2');
    });

  const longPress = Gesture.LongPress()
    .runOnJS(true)
    .minDuration(3000)
    .onStart(() => award('long', 10, 'Утримання 3 с! Бонус +10'));

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(10)
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = clamp(startX.value + e.translationX, -maxX, maxX);
      translateY.value = clamp(startY.value + e.translationY, -maxY, maxY);
    })
    .onEnd(() => {
      register('pan', 0);
      setMessage('Об\'єкт перетягнуто');
    });

  const randomPoints = () => Math.floor(Math.random() * 10) + 1;

  const flingRight = Gesture.Fling()
    .runOnJS(true)
    .direction(Directions.RIGHT)
    .onStart(() => {
      const p = randomPoints();
      award('flingRight', p, `Свайп вправо! +${p}`);
    });

  const flingLeft = Gesture.Fling()
    .runOnJS(true)
    .direction(Directions.LEFT)
    .onStart(() => {
      const p = randomPoints();
      award('flingLeft', p, `Свайп вліво! +${p}`);
    });

  const pinch = Gesture.Pinch()
    .runOnJS(true)
    .onUpdate((e) => {
      scale.value = clamp(savedScale.value * e.scale, 0.5, 2.5);
    })
    .onEnd(() => {
      const changed = Math.abs(scale.value - savedScale.value) > 0.15;
      savedScale.value = scale.value;
      if (changed) award('pinch', 3, 'Розмір змінено! Бонус +3');
    });

  const tapsGroup = Gesture.Exclusive(longPress, doubleTap, singleTap);
  const composed = Gesture.Simultaneous(
    pan,
    pinch,
    flingLeft,
    flingRight,
    tapsGroup
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value * pulse.value },
    ],
  }));

  const resetPosition = () => {
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    scale.value = withSpring(1);
    savedScale.value = 1;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.scoreLabel}>Очки</Text>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      <View style={styles.playground}>
        <GestureDetector gesture={composed}>
          <Animated.View style={[styles.object, animatedStyle]}>
            <Text style={styles.emoji}>⭐</Text>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.footer}>
        <Text style={styles.hint}>
          Клік +1 • Подвійний +2 • Утримуй 3 с +10{'\n'}
          Тягни • Швидкий свайп ←/→ • Pinch двома пальцями
        </Text>
        <Pressable style={styles.button} onPress={resetPosition}>
          <Text style={styles.buttonText}>Повернути об'єкт</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },
  header: { alignItems: 'center', paddingTop: 12 },
  scoreLabel: { fontSize: 16, color: '#6B7280' },
  score: { fontSize: 56, fontWeight: '800', color: '#4C1D95' },
  message: { fontSize: 16, color: '#6C5CE7', marginTop: 4, minHeight: 22 },
  playground: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  object: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  emoji: { fontSize: 72 },
  footer: { alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  hint: { textAlign: 'center', color: '#6B7280', lineHeight: 20 },
  button: {
    marginTop: 10,
    backgroundColor: '#4C1D95',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});