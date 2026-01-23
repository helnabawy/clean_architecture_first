import '../../domain/entities/onboarding_step.dart';
import '../../domain/repositories/onboarding_repository.dart';
import '../datasources/onboarding_local_data_source.dart';

/// Implementation of the onboarding repository
class OnboardingRepositoryImpl implements OnboardingRepository {
  final OnboardingLocalDataSource localDataSource;

  OnboardingRepositoryImpl(this.localDataSource);

  @override
  Future<List<OnboardingStep>> getOnboardingSteps() async {
    return await localDataSource.getOnboardingSteps();
  }

  @override
  Future<bool> hasCompletedOnboarding() async {
    return await localDataSource.hasCompletedOnboarding();
  }

  @override
  Future<void> completeOnboarding() async {
    await localDataSource.completeOnboarding();
  }

  @override
  Future<void> skipOnboarding() async {
    await localDataSource.skipOnboarding();
  }
}
