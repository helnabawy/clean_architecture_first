import 'package:equatable/equatable.dart';

import '../../domain/entities/onboarding_step.dart';

/// Base class for onboarding states
abstract class OnboardingState extends Equatable {
  const OnboardingState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class OnboardingInitial extends OnboardingState {
  const OnboardingInitial();
}

/// Loading state
class OnboardingLoading extends OnboardingState {
  const OnboardingLoading();
}

/// Loaded state with onboarding steps
class OnboardingLoaded extends OnboardingState {
  final List<OnboardingStep> steps;
  final int currentStepIndex;

  const OnboardingLoaded({required this.steps, this.currentStepIndex = 0});

  /// Returns the current step
  OnboardingStep get currentStep => steps[currentStepIndex];

  /// Returns true if this is the first step
  bool get isFirstStep => currentStepIndex == 0;

  /// Returns true if this is the last step
  bool get isLastStep => currentStepIndex == steps.length - 1;

  /// Returns the progress (0.0 to 1.0)
  double get progress => (currentStepIndex + 1) / steps.length;

  OnboardingLoaded copyWith({List<OnboardingStep>? steps, int? currentStepIndex}) {
    return OnboardingLoaded(steps: steps ?? this.steps, currentStepIndex: currentStepIndex ?? this.currentStepIndex);
  }

  @override
  List<Object?> get props => [steps, currentStepIndex];
}

/// Error state
class OnboardingError extends OnboardingState {
  final String message;

  const OnboardingError(this.message);

  @override
  List<Object?> get props => [message];
}

/// Completed state
class OnboardingCompleted extends OnboardingState {
  const OnboardingCompleted();
}
