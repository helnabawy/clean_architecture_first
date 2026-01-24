import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/flight_search/data/datasources/flight_search_remote_data_source.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_result_model.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_search_params_model.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockBaseNetworkClient extends Mock implements BaseNetworkClient {}

void main() {
  late FlightSearchRemoteDataSourceImpl dataSource;
  late MockBaseNetworkClient mockNetworkClient;

  setUpAll(() {
    registerFallbackValue(
      FlightSearchParamsModel(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: DateTime(2024, 6, 15),
        passengerCount: 2,
        travelClass: TravelClass.economy,
      ),
    );
  });

  setUp(() {
    mockNetworkClient = MockBaseNetworkClient();
    dataSource = FlightSearchRemoteDataSourceImpl(mockNetworkClient);
  });

  group('FlightSearchRemoteDataSourceImpl', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tDepartureTime = DateTime(2024, 6, 15, 10, 0);
    final tArrivalTime = DateTime(2024, 6, 15, 14, 30);

    final tParamsModel = FlightSearchParamsModel(
      departureLocation: 'Cairo',
      destination: 'London',
      departureDate: tDepartureDate,
      passengerCount: 2,
      travelClass: TravelClass.economy,
    );

    final tResponseData = {
      'flights': [
        {
          'flightNumber': 'BA123',
          'airline': 'British Airways',
          'departureLocation': 'Cairo',
          'destination': 'London',
          'departureTime': tDepartureTime.toIso8601String(),
          'arrivalTime': tArrivalTime.toIso8601String(),
          'price': 500.0,
          'travelClass': 'economy',
          'availableSeats': 100,
        },
        {
          'flightNumber': 'MS456',
          'airline': 'EgyptAir',
          'departureLocation': 'Cairo',
          'destination': 'London',
          'departureTime': tDepartureTime.toIso8601String(),
          'arrivalTime': tArrivalTime.toIso8601String(),
          'price': 450.0,
          'travelClass': 'economy',
          'availableSeats': 80,
        },
      ],
    };

    final tResponse = Response(
      data: tResponseData,
      statusCode: 200,
      requestOptions: RequestOptions(path: '/flights/search'),
    );

    test('should return list of flight models when response is successful', () async {
      // arrange
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(tResponse));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      expect(result, isA<Right<Failure, List<FlightResultModel>>>());
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 2);
        expect(models.first.flightNumber, 'BA123');
        expect(models.first.airline, 'British Airways');
        expect(models[1].flightNumber, 'MS456');
        expect(models[1].airline, 'EgyptAir');
      });
      verify(() => mockNetworkClient.post('/flights/search', data: tParamsModel.toJson())).called(1);
      verifyNoMoreInteractions(mockNetworkClient);
    });

    test('should return empty list when response contains no flights', () async {
      // arrange
      final emptyResponse = Response(
        data: {'flights': <dynamic>[]},
        statusCode: 200,
        requestOptions: RequestOptions(path: '/flights/search'),
      );
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(emptyResponse));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      expect(result, isA<Right<Failure, List<FlightResultModel>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (models) => expect(models, isEmpty));
      verify(() => mockNetworkClient.post('/flights/search', data: any(named: 'data'))).called(1);
    });

    test('should return failure when network client returns failure', () async {
      // arrange
      const tFailure = ServerFailure('Server error', 500);
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockNetworkClient.post('/flights/search', data: any(named: 'data'))).called(1);
    });

    test('should call network client with correct endpoint and data', () async {
      // arrange
      when(() => mockNetworkClient.post(any(), data: any(named: 'data'))).thenAnswer((_) async => Right(tResponse));

      // act
      await dataSource.searchFlights(tParamsModel);

      // assert
      final captured = verify(() => mockNetworkClient.post(captureAny(), data: captureAny())).captured;
      expect(captured[0], '/flights/search');
      expect(captured[1], tParamsModel.toJson());
    });

    test('should parse JSON correctly for all travel classes', () async {
      // arrange
      final businessParams = FlightSearchParamsModel(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        passengerCount: 1,
        travelClass: TravelClass.business,
      );

      final businessResponse = Response(
        data: {
          'flights': [
            {
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureTime': tDepartureTime.toIso8601String(),
              'arrivalTime': tArrivalTime.toIso8601String(),
              'price': 1200.0,
              'travelClass': 'business',
              'availableSeats': 50,
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/flights/search'),
      );

      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(businessResponse));

      // act
      final result = await dataSource.searchFlights(businessParams);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 1);
        expect(models.first.travelClass, TravelClass.business);
        expect(models.first.price, 1200.0);
      });
    });

    test('should handle first class travel class', () async {
      // arrange
      final firstClassParams = FlightSearchParamsModel(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        passengerCount: 1,
        travelClass: TravelClass.firstClass,
      );

      final firstClassResponse = Response(
        data: {
          'flights': [
            {
              'flightNumber': 'BA789',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureTime': tDepartureTime.toIso8601String(),
              'arrivalTime': tArrivalTime.toIso8601String(),
              'price': 2500.0,
              'travelClass': 'firstClass',
              'availableSeats': 20,
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/flights/search'),
      );

      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(firstClassResponse));

      // act
      final result = await dataSource.searchFlights(firstClassParams);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 1);
        expect(models.first.travelClass, TravelClass.firstClass);
      });
    });

    test('should handle NetworkFailure from network client', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      expect(result, const Left(tFailure));
    });

    test('should parse DateTime fields correctly', () async {
      // arrange
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(tResponse));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.departureTime, tDepartureTime);
        expect(models.first.arrivalTime, tArrivalTime);
      });
    });

    test('should parse price as double correctly', () async {
      // arrange
      final priceResponse = Response(
        data: {
          'flights': [
            {
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureTime': tDepartureTime.toIso8601String(),
              'arrivalTime': tArrivalTime.toIso8601String(),
              'price': 500, // integer price
              'travelClass': 'economy',
              'availableSeats': 100,
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/flights/search'),
      );
      when(
        () => mockNetworkClient.post('/flights/search', data: any(named: 'data')),
      ).thenAnswer((_) async => Right(priceResponse));

      // act
      final result = await dataSource.searchFlights(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.price, 500.0);
        expect(models.first.price, isA<double>());
      });
    });
  });
}
