import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../bloc/onboarding_bloc.dart';
import '../bloc/onboarding_event.dart';
import '../bloc/onboarding_state.dart';
import '../widgets/onboarding_navigation_controls.dart';
import '../widgets/onboarding_page_indicator.dart';
import '../widgets/onboarding_step_widget.dart';

/// Main onboarding page with smooth page transitions
class OnboardingPage extends StatefulWidget {
  const OnboardingPage({super.key});

  @override
  State<OnboardingPage> createState() => _OnboardingPageState();
}

class _OnboardingPageState extends State<OnboardingPage> with TickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(duration: const Duration(milliseconds: 400), vsync: this);
    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(parent: _animationController, curve: Curves.easeInOut));
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _playAnimation() {
    _animationController.reset();
    _animationController.forward();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      backgroundColor: theme.colorScheme.surface,
      body: BlocListener<OnboardingBloc, OnboardingState>(
        listener: (context, state) {
          if (state is OnboardingLoaded) {
            _playAnimation();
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
              return const Center(child: CircularProgressIndicator());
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

  Widget _buildOnboardingContent(BuildContext context, OnboardingLoaded state, ThemeData theme) {
    return Stack(
      children: [
        // Page content with PageView for smooth transitions
        Positioned.fill(
          child: PageView.builder(
            itemCount: state.steps.length,
            controller: PageController(initialPage: state.currentStepIndex),
            onPageChanged: (index) {
              context.read<OnboardingBloc>().add(JumpToStep(index));
            },
            itemBuilder: (context, index) {
              return OnboardingStepWidget(step: state.steps[index], animation: _fadeAnimation);
            },
          ),
        ),

        // Skip button at top right (positioned with safe padding)
        Positioned(
          top: MediaQuery.of(context).padding.top + 16,
          right: 24,
          child: TextButton(
            onPressed: () {
              context.read<OnboardingBloc>().add(const SkipOnboarding());
            },
            child: Text(
              'Skip',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
            ),
          ),
        ),

        // Bottom controls (page indicator and navigation)
        Positioned(
          bottom: 0,
          left: 0,
          right: 0,
          child: Container(
            padding: EdgeInsets.only(left: 24, right: 24, bottom: MediaQuery.of(context).padding.bottom + 24, top: 24),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [Color(0x00000000), Color(0x40000000)],
              ),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Page indicator
                OnboardingPageIndicator(
                  currentPage: state.currentStepIndex,
                  totalPages: state.steps.length,
                  activeColor: theme.colorScheme.primary,
                  inactiveColor: Colors.white.withOpacity(0.5),
                ),

                const SizedBox(height: 24),

                // Navigation controls
                OnboardingNavigationControls(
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
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildErrorContent(BuildContext context, OnboardingError state, ThemeData theme) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.error_outline, size: 64, color: theme.colorScheme.error),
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
              child: const Text('Try Again'),
            ),
          ],
        ),
      ),
    );
  }
}
