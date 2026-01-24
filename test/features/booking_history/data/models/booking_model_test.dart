import 'package:flutter_test/flutter_test.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_model.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

void main() {
  group('BookingModel', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tArrivalDate = DateTime(2024, 6, 15, 14, 30);

    final tModel = BookingModel(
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

    final tJson = {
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
    };

    final tEntity = Booking(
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

    test('should create model from JSON correctly', () {
      // act
      final result = BookingModel.fromJson(tJson);

      // assert
      expect(result.bookingReference, tModel.bookingReference);
      expect(result.flightNumber, tModel.flightNumber);
      expect(result.airline, tModel.airline);
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureDate, tModel.departureDate);
      expect(result.arrivalDate, tModel.arrivalDate);
      expect(result.passengerCount, tModel.passengerCount);
      expect(result.travelClass, tModel.travelClass);
      expect(result.totalPrice, tModel.totalPrice);
      expect(result.status, tModel.status);
    });

    test('should convert model to JSON correctly', () {
      // act
      final result = tModel.toJson();

      // assert
      expect(result, tJson);
    });

    test('should convert model to entity correctly', () {
      // act
      final result = tModel.toEntity();

      // assert
      expect(result, tEntity);
      expect(result.bookingReference, tModel.bookingReference);
      expect(result.flightNumber, tModel.flightNumber);
      expect(result.airline, tModel.airline);
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureDate, tModel.departureDate);
      expect(result.arrivalDate, tModel.arrivalDate);
      expect(result.passengerCount, tModel.passengerCount);
      expect(result.travelClass, tModel.travelClass);
      expect(result.totalPrice, tModel.totalPrice);
      expect(result.status, tModel.status);
    });

    test('should create model from entity correctly', () {
      // act
      final result = BookingModel.fromEntity(tEntity);

      // assert
      expect(result, tModel);
    });

    test('should handle all booking statuses', () {
      // arrange
      final confirmedJson = {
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
      };

      final pendingJson = {
        'bookingReference': 'DEF456',
        'flightNumber': 'MS456',
        'airline': 'EgyptAir',
        'departureLocation': 'Cairo',
        'destination': 'Paris',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'economy',
        'totalPrice': 500.0,
        'status': 'pending',
      };

      final cancelledJson = {
        'bookingReference': 'GHI789',
        'flightNumber': 'BA789',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'New York',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 3,
        'travelClass': 'economy',
        'totalPrice': 1500.0,
        'status': 'cancelled',
      };

      final completedJson = {
        'bookingReference': 'JKL012',
        'flightNumber': 'MS012',
        'airline': 'EgyptAir',
        'departureLocation': 'Cairo',
        'destination': 'Tokyo',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 2,
        'travelClass': 'economy',
        'totalPrice': 2000.0,
        'status': 'completed',
      };

      // act
      final confirmedResult = BookingModel.fromJson(confirmedJson);
      final pendingResult = BookingModel.fromJson(pendingJson);
      final cancelledResult = BookingModel.fromJson(cancelledJson);
      final completedResult = BookingModel.fromJson(completedJson);

      // assert
      expect(confirmedResult.status, BookingStatus.confirmed);
      expect(pendingResult.status, BookingStatus.pending);
      expect(cancelledResult.status, BookingStatus.cancelled);
      expect(completedResult.status, BookingStatus.completed);
    });

    test('should handle all travel classes', () {
      // arrange
      final economyJson = {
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
      };

      final businessJson = {
        'bookingReference': 'DEF456',
        'flightNumber': 'BA456',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'New York',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'business',
        'totalPrice': 2500.0,
        'status': 'confirmed',
      };

      final firstClassJson = {
        'bookingReference': 'GHI789',
        'flightNumber': 'BA789',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'Tokyo',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'firstClass',
        'totalPrice': 5000.0,
        'status': 'confirmed',
      };

      // act
      final economyResult = BookingModel.fromJson(economyJson);
      final businessResult = BookingModel.fromJson(businessJson);
      final firstClassResult = BookingModel.fromJson(firstClassJson);

      // assert
      expect(economyResult.travelClass, TravelClass.economy);
      expect(businessResult.travelClass, TravelClass.business);
      expect(firstClassResult.travelClass, TravelClass.firstClass);
    });

    test('should default to pending when booking status is invalid', () {
      // arrange
      final invalidJson = {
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
      };

      // act
      final result = BookingModel.fromJson(invalidJson);

      // assert
      expect(result.status, BookingStatus.pending);
    });

    test('should default to economy when travel class is invalid', () {
      // arrange
      final invalidJson = {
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
      };

      // act
      final result = BookingModel.fromJson(invalidJson);

      // assert
      expect(result.travelClass, TravelClass.economy);
    });

    test('should parse DateTime fields correctly', () {
      // act
      final result = BookingModel.fromJson(tJson);

      // assert
      expect(result.departureDate, tDepartureDate);
      expect(result.arrivalDate, tArrivalDate);
      expect(result.departureDate, isA<DateTime>());
      expect(result.arrivalDate, isA<DateTime>());
    });

    test('should parse price as double correctly', () {
      // arrange
      final integerPriceJson = {
        'bookingReference': 'ABC123',
        'flightNumber': 'BA123',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'arrivalDate': tArrivalDate.toIso8601String(),
        'passengerCount': 2,
        'travelClass': 'economy',
        'totalPrice': 1000, // integer
        'status': 'confirmed',
      };

      // act
      final result = BookingModel.fromJson(integerPriceJson);

      // assert
      expect(result.totalPrice, 1000.0);
      expect(result.totalPrice, isA<double>());
    });

    test('should convert list of models to list of entities', () {
      // arrange
      final models = [tModel, tModel];

      // act
      final result = BookingModel.toEntities(models);

      // assert
      expect(result.length, 2);
      expect(result.first, isA<Booking>());
      expect(result.first.bookingReference, tModel.bookingReference);
    });

    test('should convert list of entities to list of models', () {
      // arrange
      final entities = [tEntity, tEntity];

      // act
      final result = BookingModel.fromEntities(entities);

      // assert
      expect(result.length, 2);
      expect(result.first, isA<BookingModel>());
      expect(result.first.bookingReference, tEntity.bookingReference);
    });

    test('should handle empty list conversion', () {
      // act
      final toEntitiesResult = BookingModel.toEntities([]);
      final fromEntitiesResult = BookingModel.fromEntities([]);

      // assert
      expect(toEntitiesResult, isEmpty);
      expect(fromEntitiesResult, isEmpty);
    });
  });
}
