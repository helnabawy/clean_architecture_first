import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_bloc.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_event.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_state.dart';
import 'package:wt_mobile/features/booking_history/presentation/pages/booking_history_page.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockBookingHistoryBloc extends Mock implements BookingHistoryBloc {}

class FakeBookingHistoryEvent extends Fake implements BookingHistoryEvent {}

class FakeBookingHistoryState extends Fake implements BookingHistoryState {}

void main() {
  late MockBookingHistoryBloc mockBloc;

  setUpAll(() {
    registerFallbackValue(FakeBookingHistoryEvent());
    registerFallbackValue(FakeBookingHistoryState());
  });

  setUp(() {
    mockBloc = MockBookingHistoryBloc();
  });

  /// Helper to pump widget with mocked BLoC
  Future<void> pumpPage(WidgetTester tester, {BookingHistoryState? state}) async {
    when(() => mockBloc.state).thenReturn(state ?? const BookingHistoryFormState());
    when(() => mockBloc.stream).thenAnswer((_) => const Stream.empty());

    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<BookingHistoryBloc>.value(value: mockBloc, child: const BookingHistoryPage()),
      ),
    );
  }

  group('BookingHistoryPage Widget Tests', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tArrivalDate = DateTime(2024, 6, 15, 14, 30);

    final tBookings = [
      Booking(
        bookingReference: 'ABC123',
        flightNumber: 'BA123',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 2,
        travelClass: TravelClass.economy,
        totalPrice: 1000.0,
        status: BookingStatus.confirmed,
      ),
    ];

    // Smoke test - does the widget render?
    testWidgets('should render without errors', (tester) async {
      await pumpPage(tester);

      expect(find.byType(BookingHistoryPage), findsOneWidget);
      expect(find.text('Booking History'), findsOneWidget);
    });

    // Form state rendering
    testWidgets('should display form fields when in FormState', (tester) async {
      await pumpPage(tester);

      expect(find.text('Booking Reference'), findsOneWidget);
      expect(find.text('Email or Phone'), findsOneWidget);
      expect(find.text('Retrieve Bookings'), findsOneWidget);
    });

    // Loading state
    testWidgets('should show loading indicator when loading', (tester) async {
      await pumpPage(tester, state: const BookingHistoryLoading());

      expect(find.byType(CircularProgressIndicator), findsOneWidget);
    });

    // Error state
    testWidgets('should show error message on error state', (tester) async {
      const errorMessage = 'Failed to retrieve bookings';
      await pumpPage(tester, state: const BookingHistoryError(errorMessage));

      expect(find.text(errorMessage), findsOneWidget);
      expect(find.text('Try Again'), findsOneWidget);
    });

    // Error state - Try Again button
    testWidgets('should trigger ResetForm when Try Again is tapped', (tester) async {
      const errorMessage = 'Failed to retrieve bookings';
      await pumpPage(tester, state: const BookingHistoryError(errorMessage));

      await tester.tap(find.text('Try Again'));
      await tester.pump();

      verify(() => mockBloc.add(const ResetForm())).called(1);
    });

    // Loaded state with empty results
    testWidgets('should show empty state when no bookings found', (tester) async {
      await pumpPage(tester, state: const BookingHistoryLoaded([]));

      expect(find.text('No bookings found'), findsOneWidget);
      expect(find.byIcon(Icons.bookmark_border), findsOneWidget);
    });

    // Loaded state with results
    testWidgets('should show results list when bookings loaded', (tester) async {
      await pumpPage(tester, state: BookingHistoryLoaded(tBookings));

      expect(find.byType(ListView), findsOneWidget);
      expect(find.text('Booking #1'), findsOneWidget);
    });

    // User interaction - booking reference field
    testWidgets('should trigger UpdateBookingReference event on input', (tester) async {
      await pumpPage(tester);

      final refField = find.widgetWithText(TextField, 'Enter booking reference (e.g., ABC123)');
      await tester.enterText(refField, 'ABC123');
      await tester.pump();

      verify(() => mockBloc.add(any(that: isA<UpdateBookingReference>()))).called(1);
    });

    // User interaction - email/phone field
    testWidgets('should trigger UpdateEmailOrPhone event on input', (tester) async {
      await pumpPage(tester);

      final emailField = find.widgetWithText(TextField, 'Enter email or phone number');
      await tester.enterText(emailField, 'test@example.com');
      await tester.pump();

      verify(() => mockBloc.add(any(that: isA<UpdateEmailOrPhone>()))).called(1);
    });

    // Retrieve button disabled when form invalid
    testWidgets('should disable retrieve button when form is invalid', (tester) async {
      await pumpPage(
        tester,
        state: const BookingHistoryFormState(bookingReference: '', emailOrPhone: ''),
      );

      final elevatedButtons = find.byType(ElevatedButton);
      expect(elevatedButtons, findsOneWidget);

      final button = tester.widget<ElevatedButton>(elevatedButtons.first);
      expect(button.enabled, isFalse);
    });

    // Retrieve button enabled when form valid
    testWidgets('should enable retrieve button when form is valid', (tester) async {
      await pumpPage(
        tester,
        state: const BookingHistoryFormState(bookingReference: 'ABC123', emailOrPhone: 'test@example.com'),
      );

      final elevatedButtons = find.byType(ElevatedButton);
      expect(elevatedButtons, findsOneWidget);

      final button = tester.widget<ElevatedButton>(elevatedButtons.first);
      expect(button.enabled, isTrue);
    });

    // Retrieve button triggers RetrieveBookings event
    testWidgets('should trigger RetrieveBookings event when button is tapped', (tester) async {
      await pumpPage(
        tester,
        state: const BookingHistoryFormState(bookingReference: 'ABC123', emailOrPhone: 'test@example.com'),
      );

      await tester.tap(find.byType(ElevatedButton));
      await tester.pump();

      verify(() => mockBloc.add(const RetrieveBookings())).called(1);
    });

    // Form fields have correct icons
    testWidgets('should display correct icons for form fields', (tester) async {
      await pumpPage(tester);

      expect(find.byIcon(Icons.confirmation_number), findsOneWidget);
      expect(find.byIcon(Icons.contact_mail), findsOneWidget);
    });

    // Error state shows error icon
    testWidgets('should display error icon on error state', (tester) async {
      const errorMessage = 'Failed to retrieve bookings';
      await pumpPage(tester, state: const BookingHistoryError(errorMessage));

      expect(find.byIcon(Icons.error_outline), findsOneWidget);
    });
  });
}
