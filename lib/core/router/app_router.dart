import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:clean_architecture_first/core/router/route_names.dart';
import 'package:clean_architecture_first/core/router/route_guards.dart';
import 'package:clean_architecture_first/core/auth/auth_service.dart';
import 'package:clean_architecture_first/features/weather/presentation/pages/weather_page.dart';
import 'package:clean_architecture_first/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:clean_architecture_first/features/auth/presentation/pages/login_page.dart';
import 'package:clean_architecture_first/di/service_locator.dart';

/// Application router configuration using go_router
///
/// Features:
/// - Declarative routing
/// - Authentication guards
/// - Deep linking support
/// - Error handling
final appRouter = GoRouter(
  initialLocation: AppRoutes.home,
  debugLogDiagnostics: true,

  // Global redirect for authentication
  redirect: (context, state) {
    return authGuard(state, sl<AuthService>());
  },

  routes: [
    // Public routes

    // Home route - WeatherPage (public for demo)
    GoRoute(
      path: AppRoutes.home,
      name: AppRoutes.home,
      builder: (context, state) {
        return WeatherPage(bloc: sl<WeatherBloc>());
      },
    ),

    // Weather route (public for demo)
    GoRoute(
      path: AppRoutes.weather,
      name: AppRoutes.weather,
      builder: (context, state) {
        return WeatherPage(bloc: sl<WeatherBloc>());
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
