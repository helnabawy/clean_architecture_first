import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../domain/entities/onboarding_step.dart';

/// Widget displaying a single onboarding step with sophisticated animations
/// Features parallax scrolling, staggered element entry, and smooth transitions
class OnboardingStepWidget extends StatelessWidget {
  final OnboardingStep step;
  final Animation<double> fadeAnimation;
  final Animation<Offset> slideAnimation;
  final Animation<double> scaleAnimation;

  const OnboardingStepWidget({
    super.key,
    required this.step,
    required this.fadeAnimation,
    required this.slideAnimation,
    required this.scaleAnimation,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final size = MediaQuery.of(context).size;

    return Stack(
      children: [
        // Background image with parallax effect
        _buildParallaxBackground(size, theme),

        // Bottom gradient overlay for text readability
        _buildBottomGradient(size),

        // Content overlay with staggered animations
        _buildAnimatedContent(theme, size),
      ],
    );
  }

  /// Builds the background image with parallax scrolling effect
  Widget _buildParallaxBackground(Size size, ThemeData theme) {
    // DEBUG: Log image path being loaded
    debugPrint('DEBUG: OnboardingStepWidget - Loading image from path: ${step.imagePath}');

    return AnimatedBuilder(
      animation: Listenable.merge([fadeAnimation, scaleAnimation]),
      builder: (context, child) {
        // Professional parallax effect with ease
        final parallaxScale = 1.0 + (0.15 * (1 - _easeOutQuart(fadeAnimation.value)));
        final parallaxOffset = size.height * 0.05 * (1 - _easeInOutCubic(fadeAnimation.value));
        final opacity = _easeInOutCubic(fadeAnimation.value);

        // DEBUG: Log opacity calculation
        debugPrint(
          'DEBUG: OnboardingStepWidget AnimatedBuilder REBUILD - fadeAnimation.value: ${fadeAnimation.value}, opacity: $opacity (IMAGE VISIBILITY: ${opacity > 0.1 ? "VISIBLE" : "INVISIBLE"})',
        );

        return Opacity(
          opacity: opacity,
          child: Transform.translate(
            offset: Offset(0, -parallaxOffset),
            child: Transform.scale(scale: parallaxScale, child: child),
          ),
        );
      },
      child: SizedBox(
        width: size.width,
        height: size.height,
        child: Image.asset(
          step.imagePath,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stackTrace) {
            // DEBUG: Log error details
            debugPrint('DEBUG: OnboardingStepWidget - Image load failed for path: ${step.imagePath}');
            debugPrint('DEBUG: OnboardingStepWidget - Error: $error');
            debugPrint('DEBUG: OnboardingStepWidget - StackTrace: $stackTrace');

            return Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [theme.colorScheme.surfaceVariant, theme.colorScheme.surface],
                ),
              ),
              child: Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.explore_outlined, size: 100, color: theme.colorScheme.primary.withOpacity(0.3)),
                    const SizedBox(height: 16),
                    Text(
                      'Image not found: ${step.imagePath}',
                      style: TextStyle(color: theme.colorScheme.error),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  /// Ease-in-out cubic function for smooth transitions
  double _easeInOutCubic(double x) {
    final p = x.clamp(0.0, 1.0);
    if (p < 0.5) {
      return 4 * p * p * p;
    }
    return (1 - math.pow(-2 * p + 2, 3) / 2).toDouble();
  }

  /// Ease-out quart function for smooth deceleration
  double _easeOutQuart(double x) {
    final p = x.clamp(0.0, 1.0);
    return (1 - math.pow(1 - p, 4)).toDouble();
  }

  /// Builds the bottom gradient overlay to ensure white text readability
  Widget _buildBottomGradient(Size size) {
    return Positioned(
      bottom: 0,
      left: 0,
      right: 0,
      child: Container(
        height: size.height * 0.55,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0x00000000), // Transparent at top
              Color(0x40000000), // Light darkening in middle
              Color(0xD0000000), // Darker at bottom
              Color(0xF0000000), // Almost black at very bottom
            ],
            stops: [0.0, 0.3, 0.7, 1.0],
          ),
        ),
      ),
    );
  }

  /// Builds the content overlay with staggered animations
  Widget _buildAnimatedContent(ThemeData theme, Size size) {
    return Positioned(
      bottom: 150,
      left: 0,
      right: 0,
      child: Container(
        height: size.height * 0.55,
        padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Spacer(),
            // Title with staggered animation
            _StaggeredAnimatedWidget(animation: slideAnimation, delay: 0.0, child: _buildTitle(theme)),

            const SizedBox(height: 24),
            // Description with staggered animation
            _StaggeredAnimatedWidget(animation: slideAnimation, delay: 0.2, child: _buildDescription(theme)),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  /// Builds the title with white color and scale animation
  Widget _buildTitle(ThemeData theme) {
    return AnimatedBuilder(
      animation: scaleAnimation,
      builder: (context, child) {
        final easedScale = _easeOutBack(scaleAnimation.value);
        final easedOpacity = _easeInOutCubic(scaleAnimation.value);
        return Transform.scale(
          scale: easedScale,
          child: Opacity(
            opacity: easedOpacity.clamp(0.0, 1.0),
            child: Text(
              step.title,
              style: theme.textTheme.headlineMedium?.copyWith(
                fontWeight: FontWeight.bold,
                color: Colors.white,
                letterSpacing: -0.5,
                height: 1.2,
              ),
              textAlign: TextAlign.center,
            ),
          ),
        );
      },
    );
  }

  /// Builds the description with white color and fade animation
  Widget _buildDescription(ThemeData theme) {
    return AnimatedBuilder(
      animation: fadeAnimation,
      builder: (context, child) {
        final easedOpacity = _easeInOutCubic(fadeAnimation.value);
        return Opacity(
          opacity: easedOpacity,
          child: Transform.translate(
            offset: Offset(0, 20 * (1 - easedOpacity)),
            child: Text(
              step.description,
              style: theme.textTheme.bodyLarge?.copyWith(
                color: Colors.white.withOpacity(0.9),
                height: 1.6,
                letterSpacing: 0.2,
              ),
              textAlign: TextAlign.center,
            ),
          ),
        );
      },
    );
  }

  /// Ease-out back function for subtle bounce effect
  double _easeOutBack(double x) {
    final p = x.clamp(0.0, 1.0);
    final c1 = 1.70158;
    final c3 = c1 + 1;
    return (1 + c3 * math.pow(p - 1, 3) + c1 * math.pow(p - 1, 2)).toDouble();
  }
}

/// Widget that provides staggered animation for child widgets
class _StaggeredAnimatedWidget extends StatelessWidget {
  final Animation<Offset> animation;
  final double delay;
  final Widget child;

  const _StaggeredAnimatedWidget({required this.animation, required this.delay, required this.child});

  @override
  Widget build(BuildContext context) {
    // Calculate delayed progress from the y component of the offset
    final rawProgress = 1.0 - (animation.value.dy / 0.4);
    final delayedProgress = (rawProgress - delay).clamp(0.0, 1.0);
    final easedProgress = _easeOutQuart(delayedProgress);

    // FIX: Ensure minimum opacity of 0.3 for text visibility on initial load
    // This prevents text from being completely invisible when animations start at 0
    final clampedOpacity = (easedProgress * 0.7 + 0.3).clamp(0.0, 1.0);

    return Transform.translate(
      offset: Offset(0, 40 * (1 - easedProgress)),
      child: Opacity(opacity: clampedOpacity, child: child),
    );
  }

  /// Ease-out quart function for smooth professional animation
  double _easeOutQuart(double x) {
    final p = x.clamp(0.0, 1.0);
    return (1 - math.pow(1 - p, 4)).toDouble();
  }
}
