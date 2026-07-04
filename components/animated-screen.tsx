import { useEffect } from "react";
import { View, ViewProps } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";

interface AnimatedScreenProps extends ViewProps {
  children: React.ReactNode;
  animationType?: "fadeIn" | "slideUp" | "slideDown" | "scaleIn";
  duration?: number;
  delay?: number;
}

/**
 * AnimatedScreen - Wraps screen content with smooth entrance animations
 * 
 * Usage:
 * ```tsx
 * <AnimatedScreen animationType="fadeIn" duration={300}>
 *   <YourScreenContent />
 * </AnimatedScreen>
 * ```
 */
export function AnimatedScreen({
  children,
  animationType = "fadeIn",
  duration = 300,
  delay = 0,
  style,
  ...props
}: AnimatedScreenProps) {
  const opacity = useSharedValue(animationType === "fadeIn" ? 0 : 1);
  const translateY = useSharedValue(
    animationType === "slideUp" ? 40 : animationType === "slideDown" ? -40 : 0
  );
  const scale = useSharedValue(animationType === "scaleIn" ? 0.95 : 1);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (animationType === "fadeIn" || animationType === "slideUp" || animationType === "slideDown" || animationType === "scaleIn") {
        opacity.value = withTiming(1, {
          duration,
          easing: Easing.out(Easing.cubic),
        });
        translateY.value = withTiming(0, {
          duration,
          easing: Easing.out(Easing.cubic),
        });
        scale.value = withTiming(1, {
          duration,
          easing: Easing.out(Easing.cubic),
        });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [animationType, duration, delay, opacity, translateY, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[animatedStyle, style]} {...props}>
      {children}
    </Animated.View>
  );
}

/**
 * AnimatedCard - Individual card with staggered animation
 */
export function AnimatedCard({
  children,
  delay = 0,
  duration = 300,
  style,
  ...props
}: ViewProps & { delay?: number; duration?: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    const timer = setTimeout(() => {
      opacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withTiming(0, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, duration, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, style]} {...props}>
      {children}
    </Animated.View>
  );
}

/**
 * StaggeredContainer - Container for staggered child animations
 */
export function StaggeredContainer({
  children,
  itemDelay = 50,
  containerDelay = 0,
  style,
  ...props
}: ViewProps & { itemDelay?: number; containerDelay?: number }) {
  const childArray = Array.isArray(children) ? children : [children];

  return (
    <View style={style} {...props}>
      {childArray.map((child, index) => (
        <AnimatedCard key={index} delay={containerDelay + index * itemDelay}>
          {child}
        </AnimatedCard>
      ))}
    </View>
  );
}
