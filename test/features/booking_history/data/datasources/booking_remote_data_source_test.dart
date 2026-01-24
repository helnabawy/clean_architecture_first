import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/booking_history/data/datasources/booking_remote_data_source.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_model.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_retrieval_params_model.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

class MockBaseNetworkClient extends Mock implements BaseNetworkClient {}

void main() {
  late BookingRemoteDataSourceImpl dataSource;
  late MockBaseNetworkClient mockNetworkClient;

  setUp(() {
    mockNetworkClient = MockBaseNetworkClient();
    dataSource = BookingRemoteDataSourceImpl(mockNetworkClient);
  });

  group('BookingRemoteDataSourceImpl', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tArrivalDate = DateTime(2024, 6, 15, 14, 30);

    final tParamsModel = BookingRetrievalParamsModel(bookingReference: 'ABC123', emailOrPhone: 'test@example.com');

    final tResponseData = {
      'bookings': [
        {
          'bookingReference': 'ABC123',
          'flightNumber': 'BA123',
          'airline': 'British Airways',
          'departureLocation': 'Cairo',
          'destination': 'London',
          'departureDate': tDepartureDate.toIso8601String(),
          'arrivalDate': tArrivalDate.toIso8601String(),
          'passengerCount': 2,
          'travelClass': 'economy',
          'totalPrice': 1000.0,
          'status': 'confirmed',
        },
        {
          'bookingReference': 'DEF456',
          'flightNumber': 'MS456',
          'airline': 'EgyptAir',
          'departureLocation': 'London',
          'destination': 'Cairo',
          'departureDate': tDepartureDate.toIso8601String(),
          'arrivalDate': tArrivalDate.toIso8601String(),
          'passengerCount': 1,
          'travelClass': 'business',
          'totalPrice': 1200.0,
          'status': 'completed',
        },
      ],
    };

    final tResponse = Response(
      data: tResponseData,
      statusCode: 200,
      requestOptions: RequestOptions(path: '/bookings/history'),
    );

    test('should return list of booking models when response is successful', () async {
      // arrange
      when(() => mockNetworkClient.post('/bookings/history', data: any())).thenAnswer((_) async => Right(tResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      expect(result, isA<Right<Failure, List<BookingModel>>>());
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 2);
        expect(models.first.bookingReference, 'ABC123');
        expect(models.first.airline, 'British Airways');
        expect(models[1].bookingReference, 'DEF456');
        expect(models[1].airline, 'EgyptAir');
      });
      verify(() => mockNetworkClient.post('/bookings/history', data: tParamsModel.toJson())).called(1);
      verifyNoMoreInteractions(mockNetworkClient);
    });

    test('should return empty list when response contains no bookings', () async {
      // arrange
      final emptyResponse = Response(
        data: {'bookings': <dynamic>[]},
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(emptyResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      expect(result, isA<Right<Failure, List<BookingModel>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (models) => expect(models, isEmpty));
      verify(() => mockNetworkClient.post('/bookings/history', data: any())).called(1);
    });

    test('should return failure when network client returns failure', () async {
      // arrange
      const tFailure = ServerFailure('Server error', 500);
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockNetworkClient.post('/bookings/history', data: any())).called(1);
    });

    test('should call network client with correct endpoint and data', () async {
      // arrange
      when(() => mockNetworkClient.post(any(), data: any())).thenAnswer((_) async => Right(tResponse));

      // act
      await dataSource.getBookingHistory(tParamsModel);

      // assert
      final captured = verify(() => mockNetworkClient.post(captureAny(), data: captureAny())).captured;
      expect(captured[0], '/bookings/history');
      expect(captured[1], tParamsModel.toJson());
    });

    test('should parse JSON correctly for all booking statuses', () async {
      // arrange
      final statusResponse = Response(
        data: {
          'bookings': [
            {
              'bookingReference': 'ABC123',
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 2,
              'travelClass': 'economy',
              'totalPrice': 1000.0,
              'status': 'pending',
            },
            {
              'bookingReference': 'DEF456',
              'flightNumber': 'MS456',
              'airline': 'EgyptAir',
              'departureLocation': 'London',
              'destination': 'Cairo',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 1,
              'travelClass': 'economy',
              'totalPrice': 500.0,
              'status': 'cancelled',
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );

      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(statusResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 2);
        expect(models[0].status, BookingStatus.pending);
        expect(models[1].status, BookingStatus.cancelled);
      });
    });

    test('should parse JSON correctly for all travel classes', () async {
      // arrange
      final travelClassResponse = Response(
        data: {
          'bookings': [
            {
              'bookingReference': 'ABC123',
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 2,
              'travelClass': 'business',
              'totalPrice': 2000.0,
              'status': 'confirmed',
            },
            {
              'bookingReference': 'DEF456',
              'flightNumber': 'BA456',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'New York',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 1,
              'travelClass': 'firstClass',
              'totalPrice': 5000.0,
              'status': 'confirmed',
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );

      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(travelClassResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.length, 2);
        expect(models[0].travelClass, TravelClass.business);
        expect(models[1].travelClass, TravelClass.firstClass);
      });
    });

    test('should handle NetworkFailure from network client', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      expect(result, const Left(tFailure));
    });

    test('should parse DateTime fields correctly', () async {
      // arrange
      when(() => mockNetworkClient.post('/bookings/history', data: any())).thenAnswer((_) async => Right(tResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.departureDate, tDepartureDate);
        expect(models.first.arrivalDate, tArrivalDate);
      });
    });

    test('should parse price as double correctly', () async {
      // arrange
      final priceResponse = Response(
        data: {
          'bookings': [
            {
              'bookingReference': 'ABC123',
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 2,
              'travelClass': 'economy',
              'totalPrice': 1000, // integer price
              'status': 'confirmed',
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(priceResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.totalPrice, 1000.0);
        expect(models.first.totalPrice, isA<double>());
      });
    });

    test('should default to pending when booking status is invalid', () async {
      // arrange
      final invalidStatusResponse = Response(
        data: {
          'bookings': [
            {
              'bookingReference': 'ABC123',
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 2,
              'travelClass': 'economy',
              'totalPrice': 1000.0,
              'status': 'invalidStatus',
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(invalidStatusResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.status, BookingStatus.pending);
      });
    });

    test('should default to economy when travel class is invalid', () async {
      // arrange
      final invalidClassResponse = Response(
        data: {
          'bookings': [
            {
              'bookingReference': 'ABC123',
              'flightNumber': 'BA123',
              'airline': 'British Airways',
              'departureLocation': 'Cairo',
              'destination': 'London',
              'departureDate': tDepartureDate.toIso8601String(),
              'arrivalDate': tArrivalDate.toIso8601String(),
              'passengerCount': 2,
              'travelClass': 'invalidClass',
              'totalPrice': 1000.0,
              'status': 'confirmed',
            },
          ],
        },
        statusCode: 200,
        requestOptions: RequestOptions(path: '/bookings/history'),
      );
      when(
        () => mockNetworkClient.post('/bookings/history', data: any()),
      ).thenAnswer((_) async => Right(invalidClassResponse));

      // act
      final result = await dataSource.getBookingHistory(tParamsModel);

      // assert
      result.fold((failure) => fail('Should return Right with models'), (models) {
        expect(models.first.travelClass, TravelClass.economy);
      });
    });
  });
}
