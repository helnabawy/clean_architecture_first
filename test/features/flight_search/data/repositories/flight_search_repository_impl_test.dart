import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/flight_search/data/datasources/flight_search_remote_data_source.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_result_model.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_search_params_model.dart';
import 'package:wt_mobile/features/flight_search/data/repositories/flight_search_repository_impl.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_result.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_search_params.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockFlightSearchRemoteDataSource extends Mock implements FlightSearchRemoteDataSource {}

void main() {
  late FlightSearchRepositoryImpl repository;
  late MockFlightSearchRemoteDataSource mockRemoteDataSource;

  setUpAll(() {
    registerFallbackValue(
      FlightSearchParams(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: DateTime(2024, 6, 15),
        passengerCount: 2,
        travelClass: TravelClass.economy,
      ),
    );
  });

  setUp(() {
    mockRemoteDataSource = MockFlightSearchRemoteDataSource();
    repository = FlightSearchRepositoryImpl(mockRemoteDataSource);
  });

  group('FlightSearchRepositoryImpl', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tDepartureTime = DateTime(2024, 6, 15, 10, 0);
    final tArrivalTime = DateTime(2024, 6, 15, 14, 30);

    final tSearchParams = FlightSearchParams(
      departureLocation: 'Cairo',
      destination: 'London',
      departureDate: tDepartureDate,
      passengerCount: 2,
      travelClass: TravelClass.economy,
    );

    final tFlightResultModel1 = FlightResultModel(
      flightNumber: 'BA123',
      airline: 'British Airways',
      departureLocation: 'Cairo',
      destination: 'London',
      departureTime: tDepartureTime,
      arrivalTime: tArrivalTime,
      price: 500.0,
      travelClass: TravelClass.economy,
      availableSeats: 100,
    );

    final tFlightResultModel2 = FlightResultModel(
      flightNumber: 'MS456',
      airline: 'EgyptAir',
      departureLocation: 'Cairo',
      destination: 'London',
      departureTime: tDepartureTime,
      arrivalTime: tArrivalTime,
      price: 450.0,
      travelClass: TravelClass.economy,
      availableSeats: 80,
    );

    final tFlightResultModels = [tFlightResultModel1, tFlightResultModel2];

    test('should return list of flight entities when data source returns models', () async {
      // arrange
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => Right(tFlightResultModels));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      expect(result, isA<Right<Failure, List<FlightResult>>>());
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 2);
        expect(entities.first, isA<FlightResult>());
        expect(entities.first.flightNumber, 'BA123');
        expect(entities.first.airline, 'British Airways');
      });
      verify(() => mockRemoteDataSource.searchFlights(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return empty list when data source returns empty list', () async {
      // arrange
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => const Right(<FlightResultModel>[]));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      expect(result, isA<Right<Failure, List<FlightResult>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (entities) => expect(entities, isEmpty));
      verify(() => mockRemoteDataSource.searchFlights(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return ServerFailure when data source returns failure', () async {
      // arrange
      const tFailure = ServerFailure('Failed to search flights', 500);
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRemoteDataSource.searchFlights(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should return ServerFailure when exception is thrown', () async {
      // arrange
      when(() => mockRemoteDataSource.searchFlights(any())).thenThrow(Exception('Unexpected error'));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      expect(result, isA<Left<Failure, List<FlightResult>>>());
      result.fold((failure) {
        expect(failure, isA<ServerFailure>());
        expect(failure.message, 'Failed to search flights');
      }, (_) => fail('Should return Left with failure'));
      verify(() => mockRemoteDataSource.searchFlights(any())).called(1);
      verifyNoMoreInteractions(mockRemoteDataSource);
    });

    test('should convert FlightSearchParams to FlightSearchParamsModel', () async {
      // arrange
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => Right(tFlightResultModels));

      // act
      await repository.searchFlights(tSearchParams);

      // assert
      final captured = verify(() => mockRemoteDataSource.searchFlights(captureAny())).captured;
      expect(captured.length, 1);
      expect(captured.first, isA<FlightSearchParamsModel>());
      final model = captured.first as FlightSearchParamsModel;
      expect(model.departureLocation, tSearchParams.departureLocation);
      expect(model.destination, tSearchParams.destination);
      expect(model.passengerCount, tSearchParams.passengerCount);
      expect(model.travelClass, tSearchParams.travelClass);
    });

    test('should convert FlightResultModel to FlightResult entity', () async {
      // arrange
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => Right([tFlightResultModel1]));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 1);
        final entity = entities.first;
        expect(entity.flightNumber, tFlightResultModel1.flightNumber);
        expect(entity.airline, tFlightResultModel1.airline);
        expect(entity.departureLocation, tFlightResultModel1.departureLocation);
        expect(entity.destination, tFlightResultModel1.destination);
        expect(entity.departureTime, tFlightResultModel1.departureTime);
        expect(entity.arrivalTime, tFlightResultModel1.arrivalTime);
        expect(entity.price, tFlightResultModel1.price);
        expect(entity.travelClass, tFlightResultModel1.travelClass);
        expect(entity.availableSeats, tFlightResultModel1.availableSeats);
      });
    });

    test('should handle different travel classes correctly', () async {
      // arrange
      final businessParams = FlightSearchParams(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        passengerCount: 1,
        travelClass: TravelClass.business,
      );

      final businessModel = FlightResultModel(
        flightNumber: 'BA123',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'London',
        departureTime: tDepartureTime,
        arrivalTime: tArrivalTime,
        price: 1200.0,
        travelClass: TravelClass.business,
        availableSeats: 50,
      );

      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => Right([businessModel]));

      // act
      final result = await repository.searchFlights(businessParams);

      // assert
      result.fold((failure) => fail('Should return Right with entities'), (entities) {
        expect(entities.length, 1);
        expect(entities.first.travelClass, TravelClass.business);
      });
    });

    test('should handle NetworkFailure from data source', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(() => mockRemoteDataSource.searchFlights(any())).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await repository.searchFlights(tSearchParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRemoteDataSource.searchFlights(any())).called(1);
    });
  });
}
