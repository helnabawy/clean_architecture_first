import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';

/// Base class for widget testing with BLoC support
///
/// Provides reusable utilities for pumping widgets in tests
/// with proper BLoC and repository providers.
class WidgetTestHelper {
  /// Creates a test widget wrapper with optional BLoC providers
  ///
  /// Example:
  /// ```dart
  /// await tester.pumpWidget(
  ///   WidgetTestHelper.createTestWidget(
  ///     blocProviders: [
  ///       BlocProvider.value(value: mockBloc),
  ///     ],
  ///     child: const MyPage(),
  ///   ),
  /// );
  /// ```
  static Widget createTestWidget({
    required Widget child,
    List<BlocProvider>? blocProviders,
    List<RepositoryProvider>? repositoryProviders,
  }) {
    return MaterialApp(
      home: MultiRepositoryProvider(
        providers: repositoryProviders ?? [],
        child: MultiBlocProvider(providers: blocProviders ?? [], child: child),
      ),
    );
  }

  /// Pumps a widget with a mocked BLoC
  ///
  /// Simplifies the common pattern of testing a page with a single BLoC.
  ///
  /// Example:
  /// ```dart
  /// await WidgetTestHelper.pumpWidgetWithBloc<FlightSearchBloc, FlightSearchState>(
  ///   tester: tester,
  ///   widget: const FlightSearchPage(),
  ///   bloc: mockFlightSearchBloc,
  /// );
  /// ```
  static Future<void> pumpWidgetWithBloc<T extends BlocBase<S>, S>({
    required WidgetTester tester,
    required Widget widget,
    required T bloc,
  }) async {
    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<T>.value(value: bloc, child: widget),
      ),
    );
  }

  /// Pumps a widget with multiple BLoCs
  ///
  /// Use when a page depends on multiple BLoCs.
  static Future<void> pumpWidgetWithBlocs({
    required WidgetTester tester,
    required Widget widget,
    required List<BlocProvider> blocProviders,
  }) async {
    await tester.pumpWidget(
      MaterialApp(
        home: MultiBlocProvider(providers: blocProviders, child: widget),
      ),
    );
  }
}

/// Mixin for common widget test assertions
///
/// Include this mixin in your test file to get access to
/// reusable assertion methods.
///
/// Example:
/// ```dart
/// class _FlightSearchPageTester with WidgetTestAssertions {
///   // Now has access to assertWidgetFound, assertLoading, etc.
/// }
/// ```
mixin WidgetTestAssertions {
  /// Asserts that a widget of type T is found
  void assertWidgetFound<T extends Widget>(WidgetTester tester) {
    expect(find.byType(T), findsOneWidget, reason: '$T should be found');
  }

  /// Asserts that a widget of type T is not found
  void assertWidgetNotFound<T extends Widget>(WidgetTester tester) {
    expect(find.byType(T), findsNothing, reason: '$T should not be found');
  }

  /// Asserts that text is found
  void assertTextFound(WidgetTester tester, String text) {
    expect(find.text(text), findsOneWidget, reason: 'Text "$text" should be found');
  }

  /// Asserts that text is not found
  void assertTextNotFound(WidgetTester tester, String text) {
    expect(find.text(text), findsNothing, reason: 'Text "$text" should not be found');
  }

  /// Asserts that a loading indicator is shown
  void assertLoading(WidgetTester tester) {
    expect(find.byType(CircularProgressIndicator), findsOneWidget, reason: 'Loading indicator should be shown');
  }

  /// Asserts that no loading indicator is shown
  void assertNotLoading(WidgetTester tester) {
    expect(find.byType(CircularProgressIndicator), findsNothing, reason: 'Loading indicator should not be shown');
  }

  /// Asserts that an error message is shown
  void assertError(WidgetTester tester, String message) {
    expect(find.text(message), findsOneWidget, reason: 'Error message "$message" should be shown');
  }

  /// Asserts that a widget with specific key is found
  void assertKeyFound(WidgetTester tester, Key key) {
    expect(find.byKey(key), findsOneWidget, reason: 'Widget with key $key should be found');
  }

  /// Asserts that an icon is found
  void assertIconFound(WidgetTester tester, IconData icon) {
    expect(find.byIcon(icon), findsOneWidget, reason: 'Icon $icon should be found');
  }
}
