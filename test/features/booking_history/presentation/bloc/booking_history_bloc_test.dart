import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking_retrieval_params.dart';
import 'package:wt_mobile/features/booking_history/domain/usecases/get_booking_history_usecase.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_bloc.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_event.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_state.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockGetBookingHistoryUseCase extends Mock implements GetBookingHistoryUseCase {}

void main() {
  late BookingHistoryBloc bloc;
  late MockGetBookingHistoryUseCase mockGetBookingHistory;

  setUp(() {
    mockGetBookingHistory = MockGetBookingHistoryUseCase();
    bloc = BookingHistoryBloc(mockGetBookingHistory);
  });

  tearDown(() {
    bloc.close();
  });

  group('BookingHistoryBloc', () {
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
      Booking(
        bookingReference: 'DEF456',
        flightNumber: 'MS456',
        airline: 'EgyptAir',
        departureLocation: 'London',
        destination: 'Cairo',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 1,
        travelClass: TravelClass.business,
        totalPrice: 1200.0,
        status: BookingStatus.completed,
      ),
    ];

    test('initial state should be BookingHistoryFormState', () {
      // assert
      expect(bloc.state, isA<BookingHistoryFormState>());
      final formState = bloc.state as BookingHistoryFormState;
      expect(formState.bookingReference, '');
      expect(formState.emailOrPhone, '');
    });

    test('should update booking reference when UpdateBookingReference event is added', () {
      // arrange
      const expectedState = BookingHistoryFormState(bookingReference: 'ABC123', emailOrPhone: '');

      // act
      bloc.add(const UpdateBookingReference('ABC123'));

      // assert
      expect(bloc.state, expectedState);
    });

    test('should update email or phone when UpdateEmailOrPhone event is added', () {
      // arrange
      const expectedState = BookingHistoryFormState(bookingReference: '', emailOrPhone: 'test@example.com');

      // act
      bloc.add(const UpdateEmailOrPhone('test@example.com'));

      // assert
      expect(bloc.state, expectedState);
    });

    test('should emit loading state when RetrieveBookings event is added with valid form', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => Right(tBookings));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryLoading>()));
      verify(() => mockGetBookingHistory(any())).called(1);
    });

    test('should emit error state when form is invalid on RetrieveBookings', () async {
      // act
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryError>()));
      expect(states.last, isA<BookingHistoryFormState>());
      verifyNever(() => mockGetBookingHistory(any()));
    });

    test('should emit loaded state when bookings are retrieved successfully', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => Right(tBookings));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryLoaded>()));
      final loadedState = states.firstWhere((s) => s is BookingHistoryLoaded) as BookingHistoryLoaded;
      expect(loadedState.bookings, tBookings);
    });

    test('should emit error state when use case returns failure', () async {
      // arrange
      const tFailure = ServerFailure('Failed to get booking history', 500);
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryError>()));
      final errorState = states.firstWhere((s) => s is BookingHistoryError) as BookingHistoryError;
      expect(errorState.message, 'Failed to get booking history');
    });

    test('should emit error state when use case throws exception', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenThrow(Exception('Unexpected error'));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryError>()));
      final errorState = states.firstWhere((s) => s is BookingHistoryError) as BookingHistoryError;
      expect(errorState.message, contains('An unexpected error occurred'));
    });

    test('should reset form when ResetForm event is added', () {
      // arrange
      const expectedState = BookingHistoryFormState(bookingReference: '', emailOrPhone: '');

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const ResetForm());

      // assert
      expect(bloc.state, expectedState);
    });

    test('should not call use case when state is not BookingHistoryFormState', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => Right(tBookings));

      // act
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryError>()));
      verifyNever(() => mockGetBookingHistory(any()));
    });

    test('should call use case with correct parameters', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => Right(tBookings));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final captured = verify(() => mockGetBookingHistory(captureAny())).captured;
      expect(captured.length, 1);
      final params = captured.first as BookingRetrievalParams;
      expect(params.bookingReference, 'ABC123');
      expect(params.emailOrPhone, 'test@example.com');
    });

    test('should handle empty bookings list', () async {
      // arrange
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => const Right(<Booking>[]));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryLoaded>()));
      final loadedState = states.firstWhere((s) => s is BookingHistoryLoaded) as BookingHistoryLoaded;
      expect(loadedState.bookings, isEmpty);
    });

    test('should handle NetworkFailure', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryError>()));
      final errorState = states.firstWhere((s) => s is BookingHistoryError) as BookingHistoryError;
      expect(errorState.message, 'No internet connection');
    });

    test('should handle different booking statuses in loaded state', () async {
      // arrange
      final bookingsWithStatuses = [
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
        Booking(
          bookingReference: 'DEF456',
          flightNumber: 'MS456',
          airline: 'EgyptAir',
          departureLocation: 'Cairo',
          destination: 'Paris',
          departureDate: tDepartureDate,
          arrivalDate: tArrivalDate,
          passengerCount: 1,
          travelClass: TravelClass.business,
          totalPrice: 1500.0,
          status: BookingStatus.pending,
        ),
        Booking(
          bookingReference: 'GHI789',
          flightNumber: 'BA789',
          airline: 'British Airways',
          departureLocation: 'Cairo',
          destination: 'New York',
          departureDate: tDepartureDate,
          arrivalDate: tArrivalDate,
          passengerCount: 3,
          travelClass: TravelClass.economy,
          totalPrice: 2000.0,
          status: BookingStatus.cancelled,
        ),
      ];

      when(() => mockGetBookingHistory(any())).thenAnswer((_) async => Right(bookingsWithStatuses));

      // act
      bloc.add(const UpdateBookingReference('ABC123'));
      bloc.add(const UpdateEmailOrPhone('test@example.com'));
      bloc.add(const RetrieveBookings());

      // assert
      final states = await bloc.stream.toList();
      expect(states, contains(isA<BookingHistoryLoaded>()));
      final loadedState = states.firstWhere((s) => s is BookingHistoryLoaded) as BookingHistoryLoaded;
      expect(loadedState.bookings.length, 3);
      expect(loadedState.bookings[0].status, BookingStatus.confirmed);
      expect(loadedState.bookings[1].status, BookingStatus.pending);
      expect(loadedState.bookings[2].status, BookingStatus.cancelled);
    });
  });
}
