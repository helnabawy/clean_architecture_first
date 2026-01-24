/// Centralized route path constants
///
/// All route paths should be defined here to maintain consistency
/// and avoid typos throughout the application.
class AppRoutes {
  // Public routes (no authentication required)
  static const String onboarding = '/onboarding';
  static const String home = '/';
  static const String login = '/login';
  static const String weather = '/weather';
  static const String mainNavigation = '/main';
  static const String flightSearch = '/flight-search';
  static const String bookingHistory = '/booking-history';

  // Protected routes (authentication required)
  static const String profile = '/profile';
  static const String settings = '/settings';

  // Future routes with parameters
  // static const String weatherDetails = '/weather/:city';
}
