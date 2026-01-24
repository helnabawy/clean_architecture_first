import 'package:flutter_test/flutter_test.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_result_model.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_result.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

void main() {
  group('FlightResultModel', () {
    final tDepartureTime = DateTime(2024, 6, 15, 10, 0);
    final tArrivalTime = DateTime(2024, 6, 15, 14, 30);

    final tModel = FlightResultModel(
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

    final tJson = {
      'flightNumber': 'BA123',
      'airline': 'British Airways',
      'departureLocation': 'Cairo',
      'destination': 'London',
      'departureTime': tDepartureTime.toIso8601String(),
      'arrivalTime': tArrivalTime.toIso8601String(),
      'price': 500.0,
      'travelClass': 'economy',
      'availableSeats': 100,
    };

    final tEntity = FlightResult(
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

    test('should create model from JSON correctly', () {
      // act
      final result = FlightResultModel.fromJson(tJson);

      // assert
      expect(result.flightNumber, tModel.flightNumber);
      expect(result.airline, tModel.airline);
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureTime, tModel.departureTime);
      expect(result.arrivalTime, tModel.arrivalTime);
      expect(result.price, tModel.price);
      expect(result.travelClass, tModel.travelClass);
      expect(result.availableSeats, tModel.availableSeats);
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
      expect(result.flightNumber, tModel.flightNumber);
      expect(result.airline, tModel.airline);
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureTime, tModel.departureTime);
      expect(result.arrivalTime, tModel.arrivalTime);
      expect(result.price, tModel.price);
      expect(result.travelClass, tModel.travelClass);
      expect(result.availableSeats, tModel.availableSeats);
    });

    test('should create model from entity correctly', () {
      // act
      final result = FlightResultModel.fromEntity(tEntity);

      // assert
      expect(result, tModel);
    });

    test('should handle business travel class', () {
      // arrange
      final businessJson = {
        'flightNumber': 'BA456',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureTime': tDepartureTime.toIso8601String(),
        'arrivalTime': tArrivalTime.toIso8601String(),
        'price': 1200.0,
        'travelClass': 'business',
        'availableSeats': 50,
      };

      // act
      final result = FlightResultModel.fromJson(businessJson);

      // assert
      expect(result.travelClass, TravelClass.business);
      expect(result.price, 1200.0);
    });

    test('should handle first class travel class', () {
      // arrange
      final firstClassJson = {
        'flightNumber': 'BA789',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureTime': tDepartureTime.toIso8601String(),
        'arrivalTime': tArrivalTime.toIso8601String(),
        'price': 2500.0,
        'travelClass': 'firstClass',
        'availableSeats': 20,
      };

      // act
      final result = FlightResultModel.fromJson(firstClassJson);

      // assert
      expect(result.travelClass, TravelClass.firstClass);
      expect(result.price, 2500.0);
    });

    test('should default to economy when travel class is invalid', () {
      // arrange
      final invalidJson = {
        'flightNumber': 'BA123',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureTime': tDepartureTime.toIso8601String(),
        'arrivalTime': tArrivalTime.toIso8601String(),
        'price': 500.0,
        'travelClass': 'invalidClass',
        'availableSeats': 100,
      };

      // act
      final result = FlightResultModel.fromJson(invalidJson);

      // assert
      expect(result.travelClass, TravelClass.economy);
    });

    test('should parse integer price as double', () {
      // arrange
      final integerPriceJson = {
        'flightNumber': 'BA123',
        'airline': 'British Airways',
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureTime': tDepartureTime.toIso8601String(),
        'arrivalTime': tArrivalTime.toIso8601String(),
        'price': 500, // integer
        'travelClass': 'economy',
        'availableSeats': 100,
      };

      // act
      final result = FlightResultModel.fromJson(integerPriceJson);

      // assert
      expect(result.price, 500.0);
      expect(result.price, isA<double>());
    });

    test('should parse DateTime strings correctly', () {
      // act
      final result = FlightResultModel.fromJson(tJson);

      // assert
      expect(result.departureTime, tDepartureTime);
      expect(result.arrivalTime, tArrivalTime);
      expect(result.departureTime, isA<DateTime>());
      expect(result.arrivalTime, isA<DateTime>());
    });

    test('should convert list of models to list of entities', () {
      // arrange
      final models = [tModel, tModel];

      // act
      final result = FlightResultModel.toEntities(models);

      // assert
      expect(result.length, 2);
      expect(result.first, isA<FlightResult>());
      expect(result.first.flightNumber, tModel.flightNumber);
    });

    test('should convert list of entities to list of models', () {
      // arrange
      final entities = [tEntity, tEntity];

      // act
      final result = FlightResultModel.fromEntities(entities);

      // assert
      expect(result.length, 2);
      expect(result.first, isA<FlightResultModel>());
      expect(result.first.flightNumber, tEntity.flightNumber);
    });

    test('should handle empty list conversion', () {
      // act
      final toEntitiesResult = FlightResultModel.toEntities([]);
      final fromEntitiesResult = FlightResultModel.fromEntities([]);

      // assert
      expect(toEntitiesResult, isEmpty);
      expect(fromEntitiesResult, isEmpty);
    });
  });
}
