import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/booking_history/data/datasources/booking_remote_data_source.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_model.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_retrieval_params_model.dart';
import 'package:wt_mobile/features/booking_history/data/repositories/booking_repository_impl.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking_retrieval_params.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockBookingRemoteDataSource extends Mock implements BookingRemoteDataSource {}

void main() {
  late BookingRepositoryImpl repository;
  late MockBookingRemoteDataSource mockRemoteDataSource;

  setUp(() {
    mockRemoteDataSource = MockBookingRemoteDataSource();
    repository = BookingRepositoryImpl(mockRemoteDataSource);
  });

  group('BookingRepositoryImpl', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tArrivalDate = DateTime(2024, 6, 15, 14, 30);

    final tParams = BookingRetrievalParams(bookingReference: 'ABC123', emailOrPhone: 'test@example.com');

    final tBookingModel1 = BookingModel(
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

    final tBookingModel2 = BookingModel(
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

    final tBookingModels = [tBookingModel1, tBookingModel2];

    test('should return list of booking entities when data source returns models', () async {
      // arrange
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => Right(tBookingModels));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      expect(result, isA<Right<Failure, List<Booking>>>());
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 2);
        expect(entities.first, isA<Booking>());
        expect(entities.first.bookingReference, 'ABC123');
        expect(entities.first.airline, 'British Airways');
      });
      verify(() => mockRemoteDataSource.getBookingHistory(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return empty list when data source returns empty list', () async {
      // arrange
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => const Right(<BookingModel>[]));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      expect(result, isA<Right<Failure, List<Booking>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (entities) => expect(entities, isEmpty));
      verify(() => mockRemoteDataSource.getBookingHistory(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return ServerFailure when data source returns failure', () async {
      // arrange
      const tFailure = ServerFailure('Failed to get booking history', 500);
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRemoteDataSource.getBookingHistory(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return ServerFailure when exception is thrown', () async {
      // arrange
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenThrow(Exception('Unexpected error'));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      expect(result, isA<Left<Failure, List<Booking>>>());
      result.fold((failure) {
        expect(failure, isA<ServerFailure>());
        expect(failure.message, 'Failed to get booking history');
      }, (_) => fail('Should return Left with failure'));
      verify(() => mockRemoteDataSource.getBookingHistory(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should convert BookingRetrievalParams to BookingRetrievalParamsModel', () async {
      // arrange
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => Right(tBookingModels));

      // act
      await repository.getBookingHistory(tParams);

      // assert
      final captured = verify(() => mockRemoteDataSource.getBookingHistory(captureAny())).captured;
      expect(captured.length, 1);
      expect(captured.first, isA<BookingRetrievalParamsModel>());
      final model = captured.first as BookingRetrievalParamsModel;
      expect(model.bookingReference, tParams.bookingReference);
      expect(model.emailOrPhone, tParams.emailOrPhone);
    });

    test('should convert BookingModel to Booking entity', () async {
      // arrange
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => Right([tBookingModel1]));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 1);
        final entity = entities.first;
        expect(entity.bookingReference, tBookingModel1.bookingReference);
        expect(entity.flightNumber, tBookingModel1.flightNumber);
        expect(entity.airline, tBookingModel1.airline);
        expect(entity.departureLocation, tBookingModel1.departureLocation);
        expect(entity.destination, tBookingModel1.destination);
        expect(entity.departureDate, tBookingModel1.departureDate);
        expect(entity.arrivalDate, tBookingModel1.arrivalDate);
        expect(entity.passengerCount, tBookingModel1.passengerCount);
        expect(entity.travelClass, tBookingModel1.travelClass);
        expect(entity.totalPrice, tBookingModel1.totalPrice);
        expect(entity.status, tBookingModel1.status);
      });
    });

    test('should handle different booking statuses correctly', () async {
      // arrange
      final pendingModel = BookingModel(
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

      final cancelledModel = BookingModel(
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

      final modelsWithStatuses = [pendingModel, cancelledModel];

      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => Right(modelsWithStatuses));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 2);
        expect(entities[0].status, BookingStatus.pending);
        expect(entities[1].status, BookingStatus.cancelled);
      });
    });

    test('should handle different travel classes correctly', () async {
      // arrange
      final economyModel = BookingModel(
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

      final businessModel = BookingModel(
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

      final firstClassModel = BookingModel(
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

      final modelsWithClasses = [economyModel, businessModel, firstClassModel];

      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => Right(modelsWithClasses));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 3);
        expect(entities[0].travelClass, TravelClass.economy);
        expect(entities[1].travelClass, TravelClass.business);
        expect(entities[2].travelClass, TravelClass.firstClass);
      });
    });

    test('should handle NetworkFailure from data source', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(() => mockRemoteDataSource.getBookingHistory(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await repository.getBookingHistory(tParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRemoteDataSource.getBookingHistory(any())).called(1);
    });
  });
}
