import '../entities/onboarding_step.dart';
import '../repositories/onboarding_repository.dart';

/// Use case for retrieving onboarding steps
class GetOnboardingStepsUseCase {
  final OnboardingRepository repository;

  GetOnboardingStepsUseCase(this.repository);

  /// Returns the list of onboarding steps
  Future<List<OnboardingStep>> call() async {
    return await repository.getOnboardingSteps();
  }
}
