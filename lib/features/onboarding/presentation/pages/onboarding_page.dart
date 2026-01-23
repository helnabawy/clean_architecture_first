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

  late PageController _pageController;
  int _currentPageIndex = 0;

  @override
  void initState() {
    super.initState();
    debugPrint('DEBUG: initState called');
    _initializeAnimations();
    _pageController = PageController(initialPage: 0);
  }

  void _initializeAnimations() {
    debugPrint('DEBUG: _initializeAnimations called');
    // Fade animation for content entry
    _fadeAnimationController = AnimationController(duration: const Duration(milliseconds: 600), vsync: this);
    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _fadeAnimationController, curve: Curves.easeOutCubic));

    // Slide animation for content entry
    _slideAnimationController = AnimationController(duration: const Duration(milliseconds: 500), vsync: this);
    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.3),
      end: Offset.zero,
    ).animate(CurvedAnimation(parent: _slideAnimationController, curve: Curves.easeOutBack));

    // Scale animation for button entry
    _scaleAnimationController = AnimationController(duration: const Duration(milliseconds: 400), vsync: this);
    _scaleAnimation = Tween<double>(
      begin: 0.8,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _scaleAnimationController, curve: Curves.elasticOut));
    debugPrint('DEBUG: _initializeAnimations - Animations initialized');
  }

  void _playEntryAnimations() {
    debugPrint('DEBUG: _playEntryAnimations called - Starting animations');
    _fadeAnimationController.reset();
    _slideAnimationController.reset();
    _scaleAnimationController.reset();

    _fadeAnimationController.forward();
    _slideAnimationController.forward();
    _scaleAnimationController.forward();
  }

  @override
  void dispose() {
    _fadeAnimationController.dispose();
    _slideAnimationController.dispose();
    _scaleAnimationController.dispose();
    _pageController.dispose();
    super.dispose();
  }

  void _animateToPage(int index) {
    if (_pageController.hasClients && _pageController.page != index) {
      _pageController.animateToPage(index, duration: const Duration(milliseconds: 500), curve: Curves.easeInOutCubic);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    debugPrint('DEBUG: OnboardingPage.build called');

    return Scaffold(
      backgroundColor: theme.colorScheme.surface,
      body: BlocListener<OnboardingBloc, OnboardingState>(
        listener: (context, state) {
          debugPrint('DEBUG: BlocListener - State changed to: $state');
          if (state is OnboardingLoaded) {
            debugPrint(
              'DEBUG: BlocListener - OnboardingLoaded, currentStepIndex: ${state.currentStepIndex}, _currentPageIndex: $_currentPageIndex',
            );
            // Animate to the new page if index changed
            if (state.currentStepIndex != _currentPageIndex) {
              _animateToPage(state.currentStepIndex);
              _currentPageIndex = state.currentStepIndex;
              _playEntryAnimations();
            } else {
              // FIX: Start animations even if index is unchanged (initial load)
              debugPrint('DEBUG: BlocListener - Index unchanged, starting animations for initial load');
              _playEntryAnimations();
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
            debugPrint('DEBUG: BlocBuilder - Building state: $state');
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
    debugPrint('DEBUG: _buildOnboardingContent called - steps count: ${state.steps.length}');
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
        onPageChanged: (index) {
          context.read<OnboardingBloc>().add(JumpToStep(index));
          _currentPageIndex = index;
          _playEntryAnimations();
        },
        itemBuilder: (context, index) {
          debugPrint('DEBUG: PageView.builder - Building page $index with step: ${state.steps[index].imagePath}');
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
              offset: Offset(0, 20 * (1 - _fadeAnimation.value)),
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
        animation: _slideAnimation,
        builder: (context, child) {
          // Calculate progress from the y component of the offset
          final rawProgress = 1.0 - (_slideAnimation.value.dy / 0.3);
          final progress = rawProgress.clamp(0.0, 1.0);

          // DEBUG: Log opacity calculation
          debugPrint(
            'DEBUG: _buildBottomControls - slideAnimation.value.dy: ${_slideAnimation.value.dy}, rawProgress: $rawProgress, clampedProgress: $progress',
          );

          return Transform.translate(
            offset: Offset(0, 30 * (1 - progress)),
            child: Opacity(
              opacity: progress,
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
                      activeColor: theme.colorScheme.primary,
                      inactiveColor: Colors.white.withOpacity(0.5),
                    ),

                    const SizedBox(height: 24),

                    // Navigation controls with scale animation
                    AnimatedBuilder(
                      animation: _scaleAnimation,
                      builder: (context, child) {
                        return Transform.scale(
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
                        );
                      },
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
    _controller = AnimationController(duration: const Duration(milliseconds: 150), vsync: this);
    _scaleAnimation = Tween<double>(begin: 1.0, end: 0.95).animate(_controller);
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
    _controller = AnimationController(duration: const Duration(milliseconds: 300), vsync: this);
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
            final wasActive = index == _previousPage;

            // Calculate animation progress
            double progress = _controller.value;
            if (isActive) {
              progress = progress;
            } else if (wasActive) {
              progress = 1 - progress;
            } else {
              progress = isActive ? 1.0 : 0.0;
            }

            final width = 8.0 + (16.0 * progress);
            final opacity = 0.5 + (0.5 * progress);

            return AnimatedContainer(
              duration: const Duration(milliseconds: 300),
              margin: const EdgeInsets.symmetric(horizontal: 4),
              width: width,
              height: 8,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(4),
                color: isActive ? widget.activeColor : widget.inactiveColor.withOpacity(opacity),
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
}
