import '../repositories/onboarding_repository.dart';

/// Use case for skipping onboarding
class SkipOnboardingUseCase {
  final OnboardingRepository repository;

  SkipOnboardingUseCase(this.repository);

  /// Skips onboarding
  Future<void> call() async {
    await repository.skipOnboarding();
  }
}
