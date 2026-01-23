import 'package:flutter/foundation.dart';
import 'package:go_router/go_router.dart';
import 'package:wt_mobile/core/auth/auth_service.dart';
import 'package:wt_mobile/core/router/route_names.dart';

/// Route guard that checks authentication before allowing access
///
/// Returns the redirect path if the user should be redirected,
/// or null if the user can proceed to the requested route.
///
/// [state] - The current router state
/// [authService] - The authentication service instance
///
/// Redirects to login if:
/// - User is not authenticated
/// - User is trying to access a protected route
///
/// Redirects to home if:
/// - User is already authenticated
/// - User is trying to access the login page
String? authGuard(GoRouterState state, AuthService authService) {
  final isLoggedIn = authService.isAuthenticated;
  final isLoginRoute = state.matchedLocation == AppRoutes.login;

  debugPrint(
    'DEBUG: authGuard - matchedLocation: ${state.matchedLocation}, isLoggedIn: $isLoggedIn, isLoginRoute: $isLoginRoute',
  );

  // If not logged in and trying to access protected route, redirect to login
  if (!isLoggedIn && !isLoginRoute && _isProtectedRoute(state.matchedLocation)) {
    debugPrint('DEBUG: authGuard - Redirecting to login (not authenticated, protected route)');
    return AppRoutes.login;
  }

  // If already logged in and trying to access login, redirect to home
  if (isLoggedIn && isLoginRoute) {
    debugPrint('DEBUG: authGuard - Redirecting to home (already authenticated)');
    return AppRoutes.home;
  }

  debugPrint('DEBUG: authGuard - Allowing access');
  // Allow access
  return null;
}

/// Checks if a route requires authentication
///
/// [path] - The route path to check
///
/// Returns true if the path is a protected route that requires authentication.
bool _isProtectedRoute(String path) {
  final protectedRoutes = [AppRoutes.profile, AppRoutes.settings];

  // Check exact match
  if (protectedRoutes.contains(path)) {
    return true;
  }

  // Check if path starts with any protected route (for nested routes)
  return protectedRoutes.any((route) => path.startsWith('$route/'));
}
