import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking_retrieval_params.dart';
import 'package:wt_mobile/features/booking_history/domain/repositories/booking_repository.dart';
import 'package:wt_mobile/features/booking_history/domain/usecases/get_booking_history_usecase.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockBookingRepository extends Mock implements BookingRepository {}

void main() {
  late GetBookingHistoryUseCase useCase;
  late MockBookingRepository mockRepository;

  setUpAll(() {
    registerFallbackValue(const BookingRetrievalParams(bookingReference: 'ABC123', emailOrPhone: 'test@example.com'));
  });

  setUp(() {
    mockRepository = MockBookingRepository();
    useCase = GetBookingHistoryUseCase(mockRepository);
  });

  group('GetBookingHistoryUseCase', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tArrivalDate = DateTime(2024, 6, 15, 14, 30);

    const tParams = BookingRetrievalParams(bookingReference: 'ABC123', emailOrPhone: 'test@example.com');

    final tBooking1 = Booking(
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
    );

    final tBooking2 = Booking(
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
    );

    final tBookings = [tBooking1, tBooking2];

    test('should return list of bookings from repository when retrieval is successful', () async {
      // arrange
      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => Right(tBookings));

      // act
      final result = await useCase(tParams);

      // assert
      expect(result, Right(tBookings));
      verify(() => mockRepository.getBookingHistory(tParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return empty list when no bookings are found', () async {
      // arrange
      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => const Right(<Booking>[]));

      // act
      final result = await useCase(tParams);

      // assert
      expect(result, isA<Right<Failure, List<Booking>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (bookings) => expect(bookings, isEmpty));
      verify(() => mockRepository.getBookingHistory(tParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return ServerFailure when repository fails', () async {
      // arrange
      const tFailure = ServerFailure('Failed to get booking history', 500);
      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await useCase(tParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRepository.getBookingHistory(tParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return NetworkFailure when network error occurs', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await useCase(tParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRepository.getBookingHistory(tParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should call repository with correct parameters', () async {
      // arrange
      when(() => mockRepository.getBookingHistory(any())).thenAnswer((_) async => Right(tBookings));

      // act
      await useCase(tParams);

      // assert
      verify(() => mockRepository.getBookingHistory(tParams)).called(1);
    });

    test('should handle different booking statuses correctly', () async {
      // arrange
      final pendingBooking = Booking(
        bookingReference: 'GHI789',
        flightNumber: 'BA789',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'Paris',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 3,
        travelClass: TravelClass.economy,
        totalPrice: 1500.0,
        status: BookingStatus.pending,
      );

      final cancelledBooking = Booking(
        bookingReference: 'JKL012',
        flightNumber: 'MS012',
        airline: 'EgyptAir',
        departureLocation: 'Paris',
        destination: 'Cairo',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 1,
        travelClass: TravelClass.firstClass,
        totalPrice: 3000.0,
        status: BookingStatus.cancelled,
      );

      final bookingsWithStatuses = [pendingBooking, cancelledBooking];

      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => Right(bookingsWithStatuses));

      // act
      final result = await useCase(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with bookings'), (bookings) {
        expect(bookings.length, 2);
        expect(bookings[0].status, BookingStatus.pending);
        expect(bookings[1].status, BookingStatus.cancelled);
      });
    });

    test('should handle different travel classes in bookings', () async {
      // arrange
      final economyBooking = Booking(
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
      );

      final businessBooking = Booking(
        bookingReference: 'DEF456',
        flightNumber: 'BA456',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'New York',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 1,
        travelClass: TravelClass.business,
        totalPrice: 2500.0,
        status: BookingStatus.confirmed,
      );

      final firstClassBooking = Booking(
        bookingReference: 'GHI789',
        flightNumber: 'BA789',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'Tokyo',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 1,
        travelClass: TravelClass.firstClass,
        totalPrice: 5000.0,
        status: BookingStatus.confirmed,
      );

      final bookingsWithClasses = [economyBooking, businessBooking, firstClassBooking];

      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => Right(bookingsWithClasses));

      // act
      final result = await useCase(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with bookings'), (bookings) {
        expect(bookings.length, 3);
        expect(bookings[0].travelClass, TravelClass.economy);
        expect(bookings[1].travelClass, TravelClass.business);
        expect(bookings[2].travelClass, TravelClass.firstClass);
      });
    });

    test('should handle different passenger counts', () async {
      // arrange
      final singlePassengerBooking = Booking(
        bookingReference: 'ABC123',
        flightNumber: 'BA123',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 1,
        travelClass: TravelClass.economy,
        totalPrice: 500.0,
        status: BookingStatus.confirmed,
      );

      final groupPassengerBooking = Booking(
        bookingReference: 'DEF456',
        flightNumber: 'MS456',
        airline: 'EgyptAir',
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        arrivalDate: tArrivalDate,
        passengerCount: 5,
        travelClass: TravelClass.economy,
        totalPrice: 2250.0,
        status: BookingStatus.confirmed,
      );

      final bookingsWithDifferentCounts = [singlePassengerBooking, groupPassengerBooking];

      when(() => mockRepository.getBookingHistory(tParams)).thenAnswer((_) async => Right(bookingsWithDifferentCounts));

      // act
      final result = await useCase(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with bookings'), (bookings) {
        expect(bookings.length, 2);
        expect(bookings[0].passengerCount, 1);
        expect(bookings[1].passengerCount, 5);
      });
    });

    test('should handle different email or phone formats', () async {
      // arrange
      final phoneParams = BookingRetrievalParams(bookingReference: 'ABC123', emailOrPhone: '+201234567890');

      when(() => mockRepository.getBookingHistory(phoneParams)).thenAnswer((_) async => Right(tBookings));

      // act
      final result = await useCase(phoneParams);

      // assert
      expect(result, Right(tBookings));
      verify(() => mockRepository.getBookingHistory(phoneParams)).called(1);
    });
  });
}
