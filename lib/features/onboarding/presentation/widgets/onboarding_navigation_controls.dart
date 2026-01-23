import 'package:flutter/material.dart';

/// Widget for onboarding navigation controls (previous/next buttons)
class OnboardingNavigationControls extends StatelessWidget {
  final bool isFirstStep;
  final bool isLastStep;
  final VoidCallback onNext;
  final VoidCallback onPrevious;
  final VoidCallback onSkip;
  final VoidCallback onComplete;

  const OnboardingNavigationControls({
    super.key,
    required this.isFirstStep,
    required this.isLastStep,
    required this.onNext,
    required this.onPrevious,
    required this.onSkip,
    required this.onComplete,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
      child: Row(
        children: [
          // Previous button
          Expanded(
            child: isFirstStep
                ? const SizedBox()
                : OutlinedButton(
                    onPressed: onPrevious,
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      side: BorderSide(color: Colors.white.withOpacity(0.5)),
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Previous'),
                  ),
          ),
          const SizedBox(width: 16),
          // Next or Complete button
          Expanded(
            flex: isFirstStep ? 2 : 1,
            child: ElevatedButton(
              onPressed: isLastStep ? onComplete : onNext,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                elevation: 2,
                backgroundColor: theme.colorScheme.primary,
                foregroundColor: Colors.white,
              ),
              child: Text(
                isLastStep ? 'Get Started' : 'Next',
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
