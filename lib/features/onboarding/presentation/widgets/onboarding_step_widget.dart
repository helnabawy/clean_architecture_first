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

    // DEBUG: Log animation values
    debugPrint(
      'DEBUG: OnboardingStepWidget.build - fadeAnimation.value: ${fadeAnimation.value}, slideAnimation.value: ${slideAnimation.value}, scaleAnimation.value: ${scaleAnimation.value}',
    );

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
      animation: fadeAnimation,
      builder: (context, child) {
        return Opacity(
          opacity: fadeAnimation.value,
          child: Transform.scale(scale: 1.0 + (0.1 * (1 - fadeAnimation.value)), child: child),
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
      bottom: 0,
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
            const SizedBox(height: 16),
            // Subtitle with staggered animation
            if (step.subtitle != null)
              _StaggeredAnimatedWidget(animation: slideAnimation, delay: 0.1, child: _buildSubtitle(theme)),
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
        return Transform.scale(
          scale: scaleAnimation.value,
          child: Opacity(
            opacity: scaleAnimation.value.clamp(0.0, 1.0),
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

  /// Builds the subtitle with accent color and scale animation
  Widget _buildSubtitle(ThemeData theme) {
    return AnimatedBuilder(
      animation: scaleAnimation,
      builder: (context, child) {
        return Transform.scale(
          scale: scaleAnimation.value,
          child: Opacity(
            opacity: scaleAnimation.value.clamp(0.0, 1.0),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              decoration: BoxDecoration(
                color: theme.colorScheme.primary.withOpacity(0.2),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: theme.colorScheme.primary.withOpacity(0.4), width: 1.5),
              ),
              child: Text(
                step.subtitle!,
                style: theme.textTheme.titleMedium?.copyWith(
                  color: theme.colorScheme.primary,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.5,
                ),
                textAlign: TextAlign.center,
              ),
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
        return Opacity(
          opacity: fadeAnimation.value,
          child: Text(
            step.description,
            style: theme.textTheme.bodyLarge?.copyWith(
              color: Colors.white.withOpacity(0.9),
              height: 1.6,
              letterSpacing: 0.2,
            ),
            textAlign: TextAlign.center,
          ),
        );
      },
    );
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
    final rawProgress = 1.0 - (animation.value.dy / 0.3);
    final delayedProgress = (rawProgress - delay).clamp(0.0, 1.0);
    final easedProgress = _easeOutCubic(delayedProgress);

    // Clamp opacity to valid range [0.0, 1.0] to prevent assertion error
    final clampedOpacity = easedProgress.clamp(0.0, 1.0);

    // DEBUG: Log opacity calculation
    debugPrint(
      'DEBUG: _StaggeredAnimatedWidget - animation.value.dy: ${animation.value.dy}, rawProgress: $rawProgress, delayedProgress: $delayedProgress, easedProgress: $easedProgress, clampedOpacity: $clampedOpacity, delay: $delay',
    );

    return Transform.translate(
      offset: Offset(0, 30 * (1 - easedProgress)),
      child: Opacity(opacity: clampedOpacity, child: child),
    );
  }

  /// Cubic easing function for smooth animation
  double _easeOutCubic(double x) {
    final p = x.clamp(0.0, 1.0);
    return (1 - math.pow(1 - p, 3)).toDouble();
  }
}
