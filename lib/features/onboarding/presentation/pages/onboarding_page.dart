import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../bloc/onboarding_bloc.dart';
import '../bloc/onboarding_event.dart';
import '../bloc/onboarding_state.dart';
import '../widgets/onboarding_navigation_controls.dart';
import '../widgets/onboarding_step_widget.dart';

/// Main onboarding page with sophisticated animations
/// Features smooth page transitions, parallax scrolling, and staggered element entry
class OnboardingPage extends StatefulWidget {
  const OnboardingPage({super.key});

  @override
  State<OnboardingPage> createState() => _OnboardingPageState();
}

class _OnboardingPageState extends State<OnboardingPage> with TickerProviderStateMixin {
  late AnimationController _fadeAnimationController;
  late Animation<double> _fadeAnimation;
  late AnimationController _slideAnimationController;
  late Animation<Offset> _slideAnimation;
  late AnimationController _scaleAnimationController;
  late Animation<double> _scaleAnimation;
  late AnimationController _parallaxAnimationController;
  late Animation<double> _parallaxAnimation;

  late PageController _pageController;
  int _currentPageIndex = 0;
  double _scrollPosition = 0.0;
  bool _isInitialLoad = true;

  @override
  void initState() {
    super.initState();
    _initializeAnimations();
    _pageController = PageController(initialPage: 0, viewportFraction: 1.0);
    // Play initial animations
    _playEntryAnimations();
  }

  void _initializeAnimations() {
    // Fade animation for content entry with professional ease
    _fadeAnimationController = AnimationController(duration: const Duration(milliseconds: 800), vsync: this);
    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _fadeAnimationController, curve: _customEaseInOutCubic));

    // Slide animation for content entry with professional ease
    _slideAnimationController = AnimationController(duration: const Duration(milliseconds: 700), vsync: this);
    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.4),
      end: Offset.zero,
    ).animate(CurvedAnimation(parent: _slideAnimationController, curve: _customEaseOutQuart));

    // Scale animation for button entry with professional ease
    _scaleAnimationController = AnimationController(duration: const Duration(milliseconds: 600), vsync: this);
    _scaleAnimation = Tween<double>(
      begin: 0.85,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _scaleAnimationController, curve: _customEaseOutBack));

    // Parallax animation for smooth transitions
    _parallaxAnimationController = AnimationController(duration: const Duration(milliseconds: 600), vsync: this);
    _parallaxAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _parallaxAnimationController, curve: _customEaseInOutQuart));
  }

  void _playEntryAnimations() {
    debugPrint('DEBUG: _playEntryAnimations() called - Resetting all animations to 0 (IMAGE WILL FADE OUT)');
    _fadeAnimationController.reset();
    _slideAnimationController.reset();
    _scaleAnimationController.reset();
    _parallaxAnimationController.reset();

    // Stagger animations for professional feel
    _parallaxAnimationController.forward();
    Future.delayed(const Duration(milliseconds: 50), () => _fadeAnimationController.forward());
    Future.delayed(const Duration(milliseconds: 100), () => _slideAnimationController.forward());
    Future.delayed(const Duration(milliseconds: 150), () => _scaleAnimationController.forward());
  }

  /// Custom ease-in-out cubic curve for professional smooth transitions
  static const Curve _customEaseInOutCubic = _EaseInOutCubic();

  /// Custom ease-out quart curve for smooth deceleration
  static const Curve _customEaseOutQuart = _EaseOutQuart();

  /// Custom ease-in-out quart curve for parallax
  static const Curve _customEaseInOutQuart = _EaseInOutQuart();

  /// Custom ease-out back curve for subtle bounce effect
  static const Curve _customEaseOutBack = _EaseOutBack();

  @override
  void dispose() {
    _fadeAnimationController.dispose();
    _slideAnimationController.dispose();
    _scaleAnimationController.dispose();
    _parallaxAnimationController.dispose();
    _pageController.dispose();
    super.dispose();
  }

  void _animateToPage(int index) {
    if (_pageController.hasClients && _pageController.page != index) {
      _pageController.animateToPage(index, duration: const Duration(milliseconds: 700), curve: _customEaseInOutQuart);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      backgroundColor: theme.colorScheme.surface,
      body: BlocListener<OnboardingBloc, OnboardingState>(
        listener: (context, state) {
          debugPrint('DEBUG: BlocListener - State changed to: ${state.runtimeType}');
          if (state is OnboardingLoaded) {
            debugPrint(
              'DEBUG: BlocListener - state.currentStepIndex: ${state.currentStepIndex}, _currentPageIndex: $_currentPageIndex, _isInitialLoad: $_isInitialLoad',
            );
            // Animate to the new page if index changed
            if (state.currentStepIndex != _currentPageIndex) {
              debugPrint('DEBUG: BlocListener - Taking IF branch: Index changed, animating to page');
              _animateToPage(state.currentStepIndex);
              _currentPageIndex = state.currentStepIndex;
            } else if (_isInitialLoad) {
              debugPrint('DEBUG: BlocListener - Taking ELSE branch: Initial load, calling _playEntryAnimations()');
              // FIX: Only call _playEntryAnimations() on initial load, not during navigation
              // This prevents image from disappearing and button from rebuilding multiple times
              _playEntryAnimations();
              _isInitialLoad = false;
            }
          } else if (state is OnboardingCompleted) {
            // Navigate to home after completing onboarding
            context.go('/');
          } else if (state is OnboardingError) {
            ScaffoldMessenger.of(
              context,
            ).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: theme.colorScheme.error));
          }
        },
        child: BlocBuilder<OnboardingBloc, OnboardingState>(
          builder: (context, state) {
            if (state is OnboardingLoading) {
              return _buildLoadingContent(theme);
            } else if (state is OnboardingLoaded) {
              return _buildOnboardingContent(context, state, theme);
            } else if (state is OnboardingError) {
              return _buildErrorContent(context, state, theme);
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }

  Widget _buildLoadingContent(ThemeData theme) {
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
            // Animated loading indicator
            AnimatedBuilder(
              animation: _fadeAnimationController,
              builder: (context, child) {
                return Transform.scale(
                  scale: 0.8 + (_fadeAnimationController.value * 0.2),
                  child: Opacity(
                    opacity: _fadeAnimationController.value,
                    child: CircularProgressIndicator(
                      strokeWidth: 3,
                      valueColor: AlwaysStoppedAnimation<Color>(theme.colorScheme.primary),
                    ),
                  ),
                );
              },
            ),
            const SizedBox(height: 24),
            AnimatedBuilder(
              animation: _fadeAnimationController,
              builder: (context, child) {
                return Opacity(
                  opacity: _fadeAnimationController.value,
                  child: Text(
                    'Loading...',
                    style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.onSurface.withOpacity(0.6)),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOnboardingContent(BuildContext context, OnboardingLoaded state, ThemeData theme) {
    return Stack(
      children: [
        // Page content with PageView for smooth transitions
        Positioned.fill(child: _buildParallaxPageView(state, theme)),

        // Skip button with fade animation
        _buildSkipButton(theme, state),

        // Bottom controls with staggered animations
        _buildBottomControls(context, state, theme),
      ],
    );
  }

  Widget _buildParallaxPageView(OnboardingLoaded state, ThemeData theme) {
    return NotificationListener<ScrollNotification>(
      onNotification: (notification) {
        // Handle parallax effect on scroll
        return false;
      },
      child: PageView.builder(
        itemCount: state.steps.length,
        controller: _pageController,
        allowImplicitScrolling: false,
        onPageChanged: (index) {
          debugPrint(
            'DEBUG: onPageChanged - User swiped to index: $index, _currentPageIndex before update: $_currentPageIndex',
          );
          context.read<OnboardingBloc>().add(JumpToStep(index));
          _currentPageIndex = index;
          debugPrint('DEBUG: onPageChanged - _currentPageIndex after update: $_currentPageIndex');
          // FIX: Don't call _playEntryAnimations() here - BlocListener already handles it
          // This prevents double animation triggering
        },
        itemBuilder: (context, index) {
          return OnboardingStepWidget(
            step: state.steps[index],
            fadeAnimation: _fadeAnimation,
            slideAnimation: _slideAnimation,
            scaleAnimation: _scaleAnimation,
          );
        },
      ),
    );
  }

  Widget _buildSkipButton(ThemeData theme, OnboardingLoaded state) {
    return Positioned(
      top: MediaQuery.of(context).padding.top + 16,
      right: 24,
      child: AnimatedBuilder(
        animation: _fadeAnimation,
        builder: (context, child) {
          return Opacity(
            opacity: _fadeAnimation.value,
            child: Transform.translate(
              offset: Offset(0, 20 * (1 - _easeInOutCubic(_fadeAnimation.value))),
              child: _AnimatedSkipButton(
                onPressed: () {
                  context.read<OnboardingBloc>().add(const SkipOnboarding());
                },
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildBottomControls(BuildContext context, OnboardingLoaded state, ThemeData theme) {
    return Positioned(
      bottom: 0,
      left: 0,
      right: 0,
      child: AnimatedBuilder(
        // FIX: Merge animations to prevent multiple rebuilds
        animation: Listenable.merge([_slideAnimation, _scaleAnimation]),
        builder: (context, child) {
          // DEBUG: Log rebuild
          debugPrint(
            'DEBUG: BottomControls AnimatedBuilder (merged) REBUILD - slideAnimation.value: ${_slideAnimation.value}, scaleAnimation.value: ${_scaleAnimation.value}',
          );

          // Calculate progress from the y component of the offset
          final rawProgress = 1.0 - (_slideAnimation.value.dy / 0.4);
          final easedProgress = _easeOutQuart(rawProgress.clamp(0.0, 1.0));

          return Transform.translate(
            offset: Offset(0, 40 * (1 - easedProgress)),
            child: Opacity(
              opacity: easedProgress,
              child: Container(
                padding: EdgeInsets.only(
                  left: 24,
                  right: 24,
                  bottom: MediaQuery.of(context).padding.bottom + 24,
                  top: 24,
                ),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Colors.transparent, Colors.black.withOpacity(0.1), Colors.black.withOpacity(0.3)],
                    stops: const [0.0, 0.5, 1.0],
                  ),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Page indicator with animation
                    _AnimatedPageIndicator(
                      currentPage: state.currentStepIndex,
                      totalPages: state.steps.length,
                      activeColor: Colors.white,
                      inactiveColor: Colors.transparent,
                    ),

                    const SizedBox(height: 24),

                    // Navigation controls with scale animation - no nested AnimatedBuilder
                    Transform.scale(
                      scale: _scaleAnimation.value,
                      child: OnboardingNavigationControls(
                        isFirstStep: state.isFirstStep,
                        isLastStep: state.isLastStep,
                        onNext: () {
                          context.read<OnboardingBloc>().add(const NextStep());
                        },
                        onPrevious: () {
                          context.read<OnboardingBloc>().add(const PreviousStep());
                        },
                        onSkip: () {
                          context.read<OnboardingBloc>().add(const SkipOnboarding());
                        },
                        onComplete: () {
                          context.read<OnboardingBloc>().add(const CompleteOnboarding());
                        },
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  /// Ease-out quart function for smooth professional animation
  double _easeOutQuart(double x) {
    final p = x.clamp(0.0, 1.0);
    return (1 - math.pow(1 - p, 4)).toDouble();
  }

  /// Ease-in-out cubic function for smooth professional animation
  double _easeInOutCubic(double x) {
    final p = x.clamp(0.0, 1.0);
    if (p < 0.5) {
      return 4 * p * p * p;
    }
    return (1 - math.pow(-2 * p + 2, 3) / 2).toDouble();
  }

  Widget _buildErrorContent(BuildContext context, OnboardingError state, ThemeData theme) {
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [theme.colorScheme.surfaceVariant, theme.colorScheme.surface],
        ),
      ),
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              AnimatedBuilder(
                animation: _fadeAnimationController,
                builder: (context, child) {
                  return Transform.scale(
                    scale: _fadeAnimationController.value,
                    child: Opacity(
                      opacity: _fadeAnimationController.value,
                      child: Icon(Icons.error_outline, size: 64, color: theme.colorScheme.error),
                    ),
                  );
                },
              ),
              const SizedBox(height: 16),
              Text('Oops! Something went wrong', style: theme.textTheme.headlineSmall, textAlign: TextAlign.center),
              const SizedBox(height: 8),
              Text(
                state.message,
                style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () {
                  context.read<OnboardingBloc>().add(const LoadOnboardingSteps());
                },
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: const Text('Try Again'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Animated skip button with hover effect
class _AnimatedSkipButton extends StatefulWidget {
  final VoidCallback onPressed;

  const _AnimatedSkipButton({required this.onPressed});

  @override
  State<_AnimatedSkipButton> createState() => _AnimatedSkipButtonState();
}

class _AnimatedSkipButtonState extends State<_AnimatedSkipButton> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(duration: const Duration(milliseconds: 200), vsync: this);
    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.92,
    ).animate(CurvedAnimation(parent: _controller, curve: _EaseOutQuart()));
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: (_) => _controller.forward(),
      onTapUp: (_) {
        _controller.reverse();
        widget.onPressed();
      },
      onTapCancel: () => _controller.reverse(),
      child: AnimatedBuilder(
        animation: _scaleAnimation,
        builder: (context, child) {
          return Transform.scale(
            scale: _scaleAnimation.value,
            child: TextButton(
              onPressed: widget.onPressed,
              style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8)),
              child: Text(
                'Skip',
                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 16),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// Animated page indicator with smooth transitions
class _AnimatedPageIndicator extends StatefulWidget {
  final int currentPage;
  final int totalPages;
  final Color activeColor;
  final Color inactiveColor;

  const _AnimatedPageIndicator({
    required this.currentPage,
    required this.totalPages,
    required this.activeColor,
    required this.inactiveColor,
  });

  @override
  State<_AnimatedPageIndicator> createState() => _AnimatedPageIndicatorState();
}

class _AnimatedPageIndicatorState extends State<_AnimatedPageIndicator> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  int _previousPage = 0;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(duration: const Duration(milliseconds: 400), vsync: this);
    _controller.forward();
  }

  @override
  void didUpdateWidget(_AnimatedPageIndicator oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentPage != widget.currentPage) {
      _previousPage = oldWidget.currentPage;
      _controller.reset();
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: List.generate(widget.totalPages, (index) {
            final isActive = index == widget.currentPage;

            final size = 14.0;

            return AnimatedContainer(
              duration: const Duration(milliseconds: 400),
              curve: Curves.easeInOut,
              margin: const EdgeInsets.symmetric(horizontal: 4),
              width: size,
              height: size,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(color: Colors.white, width: 1),
                color: isActive ? widget.activeColor : widget.inactiveColor,
                boxShadow: isActive
                    ? [BoxShadow(color: widget.activeColor.withOpacity(0.4), blurRadius: 8, spreadRadius: 2)]
                    : null,
              ),
            );
          }),
        );
      },
    );
  }

  /// Ease-in-out quart function for smooth professional indicator transitions
  double _easeInOutQuart(double x) {
    final p = x.clamp(0.0, 1.0);
    if (p < 0.5) {
      return 8 * p * p * p * p;
    }
    return (1 - math.pow(-2 * p + 2, 4) / 2).toDouble();
  }
}

/// Custom ease-in-out cubic curve for professional smooth transitions
class _EaseInOutCubic extends Curve {
  const _EaseInOutCubic();

  @override
  double transform(double t) {
    final p = t.clamp(0.0, 1.0);
    if (p < 0.5) {
      return 4 * p * p * p;
    }
    return (1 - math.pow(-2 * p + 2, 3) / 2).toDouble();
  }
}

/// Custom ease-out quart curve for smooth deceleration
class _EaseOutQuart extends Curve {
  const _EaseOutQuart();

  @override
  double transform(double t) {
    final p = t.clamp(0.0, 1.0);
    return (1 - math.pow(1 - p, 4)).toDouble();
  }
}

/// Custom ease-in-out quart curve for parallax
class _EaseInOutQuart extends Curve {
  const _EaseInOutQuart();

  @override
  double transform(double t) {
    final p = t.clamp(0.0, 1.0);
    if (p < 0.5) {
      return 8 * p * p * p * p;
    }
    return (1 - math.pow(-2 * p + 2, 4) / 2).toDouble();
  }
}

/// Custom ease-out back curve for subtle bounce effect
class _EaseOutBack extends Curve {
  const _EaseOutBack();

  @override
  double transform(double t) {
    final p = t.clamp(0.0, 1.0);
    final c1 = 1.70158;
    final c3 = c1 + 1;
    return (1 + c3 * math.pow(p - 1, 3) + c1 * math.pow(p - 1, 2)).toDouble();
  }
}
