# Widget Testing Boilerplate Plan

## Overview

This plan establishes a reusable widget testing boilerplate for testing **important feature widgets only** - specifically pages and critical user interaction components.

## Current Testing Status

### Existing Test Structure
```
test/
├── helpers/
│   ├── test_helper.dart          # Mock generation (Mockito)
│   ├── test_helper.mocks.dart    # Generated mocks
│   └── dummy_data/
├── features/
│   ├── booking_history/
│   │   ├── data/                 # ✅ Complete
│   │   ├── domain/usecases/      # ✅ Complete
│   │   └── presentation/bloc/    # ✅ Complete
│   └── flight_search/
│       ├── data/                 # ✅ Complete
│       ├── domain/usecases/      # ✅ Complete
│       └── presentation/bloc/    # ❌ Missing
```

### Important Widgets to Test
| Feature | Widget | Priority | Reason |
|---------|--------|----------|--------|
| Flight Search | `FlightSearchPage` | HIGH | Main user entry point |
| Booking History | `BookingHistoryPage` | HIGH | Critical booking retrieval |
| Auth | `LoginPage` | MEDIUM | Authentication flow |

---

## Widget Testing Boilerplate

### 1. Widget Test Helper Utilities

Create reusable helpers for widget testing:

```dart
// test/helpers/widget_test_helper.dart

import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

/// Base class for widget testing with BLoC support
class WidgetTestHelper {
  /// Creates a test widget wrapper with optional BLoC providers
  static Widget createTestWidget({
    required Widget child,
    List<BlocProvider>? blocProviders,
    List<RepositoryProvider>? repositoryProviders,
  }) {
    return MaterialApp(
      home: MultiRepositoryProvider(
        providers: repositoryProviders ?? [],
        child: MultiBlocProvider(
          providers: blocProviders ?? [],
          child: child,
        ),
      ),
    );
  }

  /// Pumps a widget with a mocked BLoC
  static Future<void> pumpWidgetWithBloc<B extends StateStreamable<S>, S>({
    required WidgetTester tester,
    required Widget widget,
    required B bloc,
  }) async {
    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<B>.value(
          value: bloc,
          child: widget,
        ),
      ),
    );
  }
}

/// Mixin for common widget test assertions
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

  /// Asserts that a loading indicator is shown
  void assertLoading(WidgetTester tester) {
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  }

  /// Asserts that an error message is shown
  void assertError(WidgetTester tester, String message) {
    expect(find.text(message), findsOneWidget);
  }
}
```

### 2. Mock BLoC Base Class

```dart
// test/helpers/mock_bloc.dart

import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:mocktail/mocktail.dart';

/// Base class for mocking BLoCs
abstract class MockBloc<E, S> extends Mock implements Bloc<E, S> {
  /// The state to emit
  S? _state;

  @override
  S get state => _state ?? super.state;

  /// Sets the mock state
  set mockState(S state) => _state = state;
}

/// Fake classes for fallback values
class FakeFlightSearchEvent extends Fake implements FlightSearchEvent {}

class FakeFlightSearchState extends Fake implements FlightSearchState {}
```

### 3. Page Widget Test Template

```dart
// test/features/flight_search/presentation/pages/flight_search_page_test.dart

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import 'package:wt_mobile/features/flight_search/presentation/pages/flight_search_page.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_bloc.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_event.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_state.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

// Mock class
class MockFlightSearchBloc extends MockBloc<FlightSearchEvent, FlightSearchState>
    implements FlightSearchBloc {}

void main() {
  late MockFlightSearchBloc mockBloc;

  setUpAll(() {
    // Register fallback values for mocktail
    registerFallbackValue(FakeFlightSearchEvent());
    registerFallbackValue(FakeFlightSearchState());
  });

  setUp(() {
    mockBloc = MockFlightSearchBloc();
  });

  // Helper to pump widget
  Future<void> pumpPage(WidgetTester tester, {FlightSearchState? state}) async {
    when(() => mockBloc.state).thenReturn(state ?? const FlightSearchFormState());
    
    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<FlightSearchBloc>.value(
          value: mockBloc,
          child: const FlightSearchPage(),
        ),
      ),
    );
  }

  group('FlightSearchPage Widget Tests', () {
    // Smoke test - does the widget render?
    testWidgets('should render without errors', (tester) async {
      await pumpPage(tester);
      
      expect(find.byType(FlightSearchPage), findsOneWidget);
      expect(find.text('Search Flights'), findsOneWidget);
    });

    // Form state rendering
    testWidgets('should display form fields when in FormState', (tester) async {
      await pumpPage(tester);

      expect(find.text('Departure Location'), findsOneWidget);
      expect(find.text('Destination'), findsOneWidget);
      expect(find.text('Departure Date'), findsOneWidget);
      expect(find.text('Passengers:'), findsOneWidget);
      expect(find.text('Travel Class:'), findsOneWidget);
    });

    // Loading state
    testWidgets('should show loading indicator when loading', (tester) async {
      await pumpPage(tester, state: FlightSearchLoading());

      expect(find.byType(CircularProgressIndicator), findsOneWidget);
    });

    // Error state
    testWidgets('should show error message on error state', (tester) async {
      const errorMessage = 'Failed to search flights';
      await pumpPage(tester, state: const FlightSearchError(errorMessage));

      expect(find.text(errorMessage), findsOneWidget);
      expect(find.text('Try Again'), findsOneWidget);
    });

    // Loaded state with results
    testWidgets('should show results list when flights loaded', (tester) async {
      await pumpPage(tester, state: FlightSearchLoaded(flights: [
        // Add test flight data here
      ]));

      expect(find.byType(ListView), findsOneWidget);
    });

    // User interaction - departure field
    testWidgets('should trigger UpdateDepartureLocation event on input', (tester) async {
      await pumpPage(tester);

      await tester.enterText(
        find.widgetWithText(TextField, 'Departure Location').first,
        'Cairo',
      );

      verify(() => mockBloc.add(any(that: isA<UpdateDepartureLocation>()))).called(1);
    });

    // Search button disabled when form invalid
    testWidgets('should disable search button when form is invalid', (tester) async {
      await pumpPage(tester, state: const FlightSearchFormState(
        departureLocation: '',
        destination: '',
        departureDate: null,
        passengerCount: 1,
        travelClass: TravelClass.economy,
      ));

      final button = tester.widget<ElevatedButton>(find.byType(ElevatedButton));
      expect(button.enabled, isFalse);
    });

    // Search button enabled when form valid
    testWidgets('should enable search button when form is valid', (tester) async {
      await pumpPage(tester, state: FlightSearchFormState(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: DateTime.now(),
        passengerCount: 1,
        travelClass: TravelClass.economy,
      ));

      final button = tester.widget<ElevatedButton>(find.byType(ElevatedButton));
      expect(button.enabled, isTrue);
    });
  });
}
```

---

## Implementation Steps

### Step 1: Create Widget Test Helpers
- [ ] Create `test/helpers/widget_test_helper.dart`
- [ ] Create `test/helpers/mock_bloc.dart`
- [ ] Register fallback values for all event/state types

### Step 2: Create Flight Search BLoC Test
- [ ] Create `test/features/flight_search/presentation/bloc/flight_search_bloc_test.dart`
- [ ] Follow pattern from `booking_history_bloc_test.dart`

### Step 3: Create Page Widget Tests
- [ ] Create `test/features/flight_search/presentation/pages/flight_search_page_test.dart`
- [ ] Create `test/features/booking_history/presentation/pages/booking_history_page_test.dart`

### Step 4: Run Tests and Verify Coverage
```bash
flutter test --coverage
genhtml coverage/lcov.info -o coverage/html
open coverage/html/index.html
```

---

## Key Testing Patterns

### 1. Smoke Tests
```dart
testWidgets('renders without crashing', (tester) async {
  await pumpPage(tester);
  expect(find.byType(FlightSearchPage), findsOneWidget);
});
```

### 2. State-Based Rendering
```dart
testWidgets('shows loading indicator when loading', (tester) async {
  await pumpPage(tester, state: FlightSearchLoading());
  expect(find.byType(CircularProgressIndicator), findsOneWidget);
});
```

### 3. User Interaction
```dart
testWidgets('triggers event on button tap', (tester) async {
  await pumpPage(tester);
  await tester.tap(find.byType(ElevatedButton));
  verify(() => mockBloc.add(SearchFlights())).called(1);
});
```

### 4. Form Validation
```dart
testWidgets('validates form before submission', (tester) async {
  await pumpPage(tester, state: const FlightSearchFormState());
  final button = tester.widget<ElevatedButton>(find.byType(ElevatedButton));
  expect(button.enabled, isFalse);
});
```

---

## Files to Create

| File Path | Purpose |
|-----------|---------|
| `test/helpers/widget_test_helper.dart` | Reusable widget testing utilities |
| `test/helpers/mock_bloc.dart` | Mock BLoC base class |
| `test/features/flight_search/presentation/bloc/flight_search_bloc_test.dart` | BLoC unit tests |
| `test/features/flight_search/presentation/pages/flight_search_page_test.dart` | Page widget tests |
| `test/features/booking_history/presentation/pages/booking_history_page_test.dart` | Page widget tests |

---

## Notes

- Focus on **important feature widgets only** - not every widget
- Use `mocktail` for mocking (already in use)
- Follow AAA pattern: Arrange, Act, Assert
- Keep tests simple and readable
- Each test should be independent
