import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_result.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_bloc.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_event.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_state.dart';
import 'package:wt_mobile/features/flight_search/presentation/pages/flight_search_page.dart';

class MockFlightSearchBloc extends Mock implements FlightSearchBloc {}

class FakeFlightSearchEvent extends Fake implements FlightSearchEvent {}

class FakeFlightSearchState extends Fake implements FlightSearchState {}

void main() {
  late MockFlightSearchBloc mockBloc;

  setUpAll(() {
    registerFallbackValue(FakeFlightSearchEvent());
    registerFallbackValue(FakeFlightSearchState());
  });

  setUp(() {
    mockBloc = MockFlightSearchBloc();
  });

  /// Helper to pump widget with mocked BLoC
  Future<void> pumpPage(WidgetTester tester, {FlightSearchState? state}) async {
    when(() => mockBloc.state).thenReturn(state ?? const FlightSearchFormState());
    when(() => mockBloc.stream).thenAnswer((_) => const Stream.empty());

    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<FlightSearchBloc>.value(value: mockBloc, child: const FlightSearchPage()),
      ),
    );
  }

  group('FlightSearchPage Widget Tests', () {
    // Smoke test - does the widget render?
    testWidgets('should render without errors', (tester) async {
      await pumpPage(tester);

      expect(find.byType(FlightSearchPage), findsOneWidget);
      // AppBar title
      expect(find.descendant(of: find.byType(AppBar), matching: find.text('Search Flights')), findsOneWidget);
    });

    // Form state rendering
    testWidgets('should display form fields when in FormState', (tester) async {
      await pumpPage(tester);

      expect(find.text('Departure Location'), findsOneWidget);
      expect(find.text('Destination'), findsOneWidget);
      expect(find.text('Departure Date'), findsOneWidget);
      expect(find.textContaining('Passengers'), findsOneWidget);
      expect(find.text('Travel Class:'), findsOneWidget);
    });

    // Loading state
    testWidgets('should show loading indicator when loading', (tester) async {
      await pumpPage(tester, state: const FlightSearchLoading());

      expect(find.byType(CircularProgressIndicator), findsOneWidget);
    });

    // Error state
    testWidgets('should show error message on error state', (tester) async {
      const errorMessage = 'Failed to search flights';
      await pumpPage(tester, state: const FlightSearchError(errorMessage));

      expect(find.text(errorMessage), findsOneWidget);
      expect(find.text('Try Again'), findsOneWidget);
    });

    // Error state - Try Again button
    testWidgets('should trigger ResetSearch when Try Again is tapped', (tester) async {
      const errorMessage = 'Failed to search flights';
      await pumpPage(tester, state: const FlightSearchError(errorMessage));

      await tester.tap(find.text('Try Again'));
      await tester.pump();

      verify(() => mockBloc.add(const ResetSearch())).called(1);
    });

    // Loaded state with empty results
    testWidgets('should show empty state when no flights found', (tester) async {
      await pumpPage(tester, state: const FlightSearchLoaded([]));

      expect(find.text('No flights found'), findsOneWidget);
      expect(find.byIcon(Icons.flight), findsOneWidget);
    });

    // Loaded state with results
    testWidgets('should show results list when flights loaded', (tester) async {
      final tDepartureTime = DateTime(2024, 6, 15, 10, 30);
      final flights = [
        FlightResult(
          flightNumber: 'BA123',
          airline: 'British Airways',
          departureLocation: 'Cairo',
          destination: 'London',
          departureTime: tDepartureTime,
          arrivalTime: tDepartureTime.add(const Duration(hours: 5)),
          price: 500.0,
          travelClass: TravelClass.economy,
          availableSeats: 50,
        ),
      ];

      await pumpPage(tester, state: FlightSearchLoaded(flights));

      expect(find.byType(ListView), findsOneWidget);
      expect(find.text('Flight 1'), findsOneWidget);
    });

    // Search button disabled when form invalid
    testWidgets('should disable search button when form is invalid', (tester) async {
      await pumpPage(
        tester,
        state: const FlightSearchFormState(
          departureLocation: '',
          destination: '',
          departureDate: null,
          passengerCount: 1,
          travelClass: TravelClass.economy,
        ),
      );

      final elevatedButtons = find.byType(ElevatedButton);
      expect(elevatedButtons, findsOneWidget);

      final button = tester.widget<ElevatedButton>(elevatedButtons.first);
      expect(button.enabled, isFalse);
    });

    // Search button enabled when form valid
    testWidgets('should enable search button when form is valid', (tester) async {
      await pumpPage(
        tester,
        state: FlightSearchFormState(
          departureLocation: 'Cairo',
          destination: 'London',
          departureDate: DateTime.now(),
          passengerCount: 1,
          travelClass: TravelClass.economy,
        ),
      );

      final elevatedButtons = find.byType(ElevatedButton);
      expect(elevatedButtons, findsOneWidget);

      final button = tester.widget<ElevatedButton>(elevatedButtons.first);
      expect(button.enabled, isTrue);
    });

    // Search button triggers SearchFlights event
    testWidgets('should trigger SearchFlights event when button is tapped', (tester) async {
      await pumpPage(
        tester,
        state: FlightSearchFormState(
          departureLocation: 'Cairo',
          destination: 'London',
          departureDate: DateTime.now(),
          passengerCount: 1,
          travelClass: TravelClass.economy,
        ),
      );

      await tester.tap(find.byType(ElevatedButton));
      await tester.pump();

      verify(() => mockBloc.add(const SearchFlights())).called(1);
    });

    // Travel class selector
    testWidgets('should display travel class options', (tester) async {
      await pumpPage(tester);

      expect(find.text('Economy'), findsOneWidget);
      expect(find.text('Business'), findsOneWidget);
      expect(find.text('First Class'), findsOneWidget);
    });

    // Date picker field
    testWidgets('should display date picker field', (tester) async {
      await pumpPage(tester);

      expect(find.text('Departure Date'), findsOneWidget);
      expect(find.byIcon(Icons.calendar_today), findsOneWidget);
    });

    // Form fields have correct icons
    testWidgets('should display correct icons for form fields', (tester) async {
      await pumpPage(tester);

      expect(find.byIcon(Icons.location_on), findsOneWidget);
      expect(find.byIcon(Icons.flight_land), findsOneWidget);
    });
  });
}
