import 'package:flutter/material.dart';

import '../../domain/entities/onboarding_step.dart';

/// Widget displaying a single onboarding step with background image and content
class OnboardingStepWidget extends StatelessWidget {
  final OnboardingStep step;
  final Animation<double> animation;

  const OnboardingStepWidget({super.key, required this.step, required this.animation});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final size = MediaQuery.of(context).size;

    return AnimatedBuilder(
      animation: animation,
      builder: (context, child) {
        return Opacity(
          opacity: animation.value,
          child: Transform.translate(offset: Offset(0, 40 * (1 - animation.value)), child: child),
        );
      },
      child: SizedBox(
        width: size.width,
        height: size.height,
        child: Stack(
          children: [
            // Background image
            _buildBackgroundImage(size, theme),

            // Bottom gradient overlay for text readability
            _buildBottomGradient(size),

            // Content overlay
            _buildContent(theme, size),
          ],
        ),
      ),
    );
  }

  /// Builds the background image that fills the screen
  Widget _buildBackgroundImage(Size size, ThemeData theme) {
    return Positioned.fill(
      child: Image.asset(
        step.imagePath,
        fit: BoxFit.cover,
        errorBuilder: (context, error, stackTrace) {
          return Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [theme.colorScheme.surfaceVariant, theme.colorScheme.surface],
              ),
            ),
            child: Center(
              child: Icon(Icons.explore_outlined, size: 100, color: theme.colorScheme.primary.withOpacity(0.3)),
            ),
          );
        },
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

  /// Builds the content overlay with title, subtitle, and description
  Widget _buildContent(ThemeData theme, Size size) {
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
            // Title
            _buildTitle(theme),
            const SizedBox(height: 16),
            // Subtitle
            if (step.subtitle != null) _buildSubtitle(theme),
            const SizedBox(height: 24),
            // Description
            _buildDescription(theme),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  /// Builds the title with white color
  Widget _buildTitle(ThemeData theme) {
    return Text(
      step.title,
      style: theme.textTheme.headlineMedium?.copyWith(
        fontWeight: FontWeight.bold,
        color: Colors.white,
        letterSpacing: -0.5,
        height: 1.2,
      ),
      textAlign: TextAlign.center,
    );
  }

  /// Builds the subtitle with accent color
  Widget _buildSubtitle(ThemeData theme) {
    return Container(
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
    );
  }

  /// Builds the description with white color
  Widget _buildDescription(ThemeData theme) {
    return Text(
      step.description,
      style: theme.textTheme.bodyLarge?.copyWith(color: Colors.white.withOpacity(0.9), height: 1.6, letterSpacing: 0.2),
      textAlign: TextAlign.center,
    );
  }
}
