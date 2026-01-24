import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:wt_mobile/core/auth/auth_service.dart';
import 'package:wt_mobile/core/router/route_guards.dart';
import 'package:wt_mobile/core/router/route_names.dart';
import 'package:wt_mobile/di/service_locator.dart';
import 'package:wt_mobile/features/auth/presentation/pages/login_page.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_bloc.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_bloc.dart';
import 'package:wt_mobile/features/main_navigation/pages/main_navigation_page.dart';
import 'package:wt_mobile/features/onboarding/presentation/bloc/onboarding_bloc.dart';
import 'package:wt_mobile/features/onboarding/presentation/bloc/onboarding_event.dart';
import 'package:wt_mobile/features/onboarding/presentation/pages/onboarding_page.dart';

/// Application router configuration using go_router
///
/// Features:
/// - Declarative routing
/// - Authentication guards
/// - Deep linking support
/// - Error handling
final appRouter = GoRouter(
  initialLocation: AppRoutes.onboarding,
  debugLogDiagnostics: true,

  // Global redirect for authentication
  redirect: (context, state) {
    final redirect = authGuard(state, sl<AuthService>());
    if (redirect != null) {
      debugPrint('DEBUG: Router redirect - from: ${state.matchedLocation}, to: $redirect');
    }
    return redirect;
  },

  routes: [
    // Public routes

    // Onboarding route
    GoRoute(
      path: AppRoutes.onboarding,
      name: AppRoutes.onboarding,
      builder: (context, state) {
        debugPrint('DEBUG: Onboarding route builder called');
        return BlocProvider(
          create: (context) {
            debugPrint('DEBUG: Creating OnboardingBloc');
            final bloc = sl<OnboardingBloc>();
            debugPrint('DEBUG: Adding LoadOnboardingSteps event');
            bloc.add(const LoadOnboardingSteps());
            return bloc;
          },
          child: const OnboardingPage(),
        );
      },
    ),

    // Home route - WeatherPage (public for demo)
    GoRoute(
      path: AppRoutes.home,
      name: AppRoutes.home,
      builder: (context, state) {
        return MultiBlocProvider(
          providers: [
            BlocProvider(create: (context) => sl<FlightSearchBloc>()),
            BlocProvider(create: (context) => sl<BookingHistoryBloc>()),
          ],
          child: const MainNavigationPage(),
        );
      },
    ),

    // Login route
    GoRoute(
      path: AppRoutes.login,
      name: AppRoutes.login,
      builder: (context, state) {
        return const LoginPage();
      },
    ),

    // Main Navigation route
    GoRoute(
      path: AppRoutes.mainNavigation,
      name: AppRoutes.mainNavigation,
      builder: (context, state) {
        return MultiBlocProvider(
          providers: [
            BlocProvider(create: (context) => sl<FlightSearchBloc>()),
            BlocProvider(create: (context) => sl<BookingHistoryBloc>()),
          ],
          child: const MainNavigationPage(),
        );
      },
    ),

    // Protected routes (require authentication)

    // Profile route
    GoRoute(
      path: AppRoutes.profile,
      name: AppRoutes.profile,
      builder: (context, state) {
        return const Scaffold(body: Center(child: Text('Profile Page (Protected)')));
      },
    ),

    // Settings route
    GoRoute(
      path: AppRoutes.settings,
      name: AppRoutes.settings,
      builder: (context, state) {
        return const Scaffold(body: Center(child: Text('Settings Page (Protected)')));
      },
    ),
  ],

  // Error handling
  errorBuilder: (context, state) {
    return Scaffold(
      appBar: AppBar(title: const Text('Error')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 48, color: Colors.red),
            const SizedBox(height: 16),
            Text('Error: ${state.error}'),
            const SizedBox(height: 16),
            ElevatedButton(onPressed: () => context.go(AppRoutes.home), child: const Text('Go Home')),
          ],
        ),
      ),
    );
  },
);
