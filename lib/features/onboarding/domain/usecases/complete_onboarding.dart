import '../repositories/onboarding_repository.dart';

/// Use case for completing onboarding
class CompleteOnboardingUseCase {
  final OnboardingRepository repository;

  CompleteOnboardingUseCase(this.repository);

  /// Marks onboarding as completed
  Future<void> call() async {
    await repository.completeOnboarding();
  }
}
