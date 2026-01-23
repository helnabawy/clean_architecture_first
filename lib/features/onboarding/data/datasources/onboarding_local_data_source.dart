import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/entities/onboarding_step.dart';
import '../models/onboarding_step_model.dart';

/// Local data source for onboarding data
class OnboardingLocalDataSource {
  final SharedPreferences sharedPreferences;

  /// Key for storing onboarding completion status
  static const String _onboardingCompletedKey = 'onboarding_completed';

  OnboardingLocalDataSource(this.sharedPreferences);

  /// Returns the list of onboarding steps
  Future<List<OnboardingStep>> getOnboardingSteps() async {
    // Static onboarding steps for the app
    return const [
      OnboardingStepModel(
        title: 'Discover Amazing Places',
        description: 'Explore breathtaking destinations around the world and create unforgettable memories.',
        imagePath: 'assets/images/onboarding1.png',
        subtitle: 'Adventure awaits',
      ),
      OnboardingStepModel(
        title: 'Plan Your Perfect Trip',
        description: 'Customize your travel itinerary with ease and manage all your bookings in one place.',
        imagePath: 'assets/images/onboarding2.png',
        subtitle: 'Your journey, your way',
      ),
      OnboardingStepModel(
        title: 'Connect with Travelers',
        description: 'Join a community of explorers, share experiences, and discover hidden gems together.',
        imagePath: 'assets/images/onboarding3.png',
        subtitle: 'Share the adventure',
      ),
    ];
  }

  /// Checks if the user has completed onboarding
  Future<bool> hasCompletedOnboarding() async {
    return sharedPreferences.getBool(_onboardingCompletedKey) ?? false;
  }

  /// Marks onboarding as completed
  Future<void> completeOnboarding() async {
    await sharedPreferences.setBool(_onboardingCompletedKey, true);
  }

  /// Skips onboarding (same as completing)
  Future<void> skipOnboarding() async {
    await sharedPreferences.setBool(_onboardingCompletedKey, true);
  }
}
