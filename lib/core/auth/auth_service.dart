/// Authentication service stub for route guards
///
/// This service manages authentication state and provides
/// methods for login, logout, and checking authentication status.
class AuthService {
  bool _isAuthenticated = false;

  /// Returns true if user is authenticated
  bool get isAuthenticated => _isAuthenticated;

  /// Login user (stub implementation)
  ///
  /// [username] - The user's username
  /// [password] - The user's password
  ///
  /// Throws [Exception] if login fails.
  Future<void> login(String username, String password) async {
    // TODO: Implement actual authentication logic
    await Future.delayed(const Duration(milliseconds: 500));
    _isAuthenticated = true;
  }

  /// Logout user
  Future<void> logout() async {
    _isAuthenticated = false;
  }

  /// Reset auth state (useful for testing)
  void reset() {
    _isAuthenticated = false;
  }
}
