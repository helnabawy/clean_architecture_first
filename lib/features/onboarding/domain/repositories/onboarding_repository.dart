import '../entities/onboarding_step.dart';

/// Repository interface for onboarding data
abstract class OnboardingRepository {
  /// Returns the list of onboarding steps
  Future<List<OnboardingStep>> getOnboardingSteps();

  /// Checks if the user has completed onboarding
  Future<bool> hasCompletedOnboarding();

  /// Marks onboarding as completed
  Future<void> completeOnboarding();

  /// Skips onboarding
  Future<void> skipOnboarding();
}
