import 'package:equatable/equatable.dart';

/// Base class for onboarding events
abstract class OnboardingEvent extends Equatable {
  const OnboardingEvent();

  @override
  List<Object?> get props => [];
}

/// Event to load onboarding steps
class LoadOnboardingSteps extends OnboardingEvent {
  const LoadOnboardingSteps();
}

/// Event to navigate to the next step
class NextStep extends OnboardingEvent {
  const NextStep();
}

/// Event to navigate to the previous step
class PreviousStep extends OnboardingEvent {
  const PreviousStep();
}

/// Event to complete onboarding
class CompleteOnboarding extends OnboardingEvent {
  const CompleteOnboarding();
}

/// Event to skip onboarding
class SkipOnboarding extends OnboardingEvent {
  const SkipOnboarding();
}

/// Event to jump to a specific step
class JumpToStep extends OnboardingEvent {
  final int stepIndex;

  const JumpToStep(this.stepIndex);

  @override
  List<Object?> get props => [stepIndex];
}
