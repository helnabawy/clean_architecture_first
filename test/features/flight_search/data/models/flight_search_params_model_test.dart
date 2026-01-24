import 'package:flutter_test/flutter_test.dart';
import 'package:wt_mobile/features/flight_search/data/models/flight_search_params_model.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_search_params.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';

void main() {
  group('FlightSearchParamsModel', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tDepartureTime = DateTime(2024, 6, 15, 10, 0);

    final tModel = FlightSearchParamsModel(
      departureLocation: 'Cairo',
      destination: 'London',
      departureDate: tDepartureDate,
      departureTime: tDepartureTime,
      passengerCount: 2,
      travelClass: TravelClass.economy,
    );

    final tJson = {
      'departureLocation': 'Cairo',
      'destination': 'London',
      'departureDate': tDepartureDate.toIso8601String(),
      'departureTime': tDepartureTime.toIso8601String(),
      'passengerCount': 2,
      'travelClass': 'economy',
    };

    final tEntity = FlightSearchParams(
      departureLocation: 'Cairo',
      destination: 'London',
      departureDate: tDepartureDate,
      departureTime: tDepartureTime,
      passengerCount: 2,
      travelClass: TravelClass.economy,
    );

    test('should create model from JSON correctly', () {
      // act
      final result = FlightSearchParamsModel.fromJson(tJson);

      // assert
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureDate, tModel.departureDate);
      expect(result.departureTime, tModel.departureTime);
      expect(result.passengerCount, tModel.passengerCount);
      expect(result.travelClass, tModel.travelClass);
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
      expect(result.departureLocation, tModel.departureLocation);
      expect(result.destination, tModel.destination);
      expect(result.departureDate, tModel.departureDate);
      expect(result.departureTime, tModel.departureTime);
      expect(result.passengerCount, tModel.passengerCount);
      expect(result.travelClass, tModel.travelClass);
    });

    test('should create model from entity correctly', () {
      // act
      final result = FlightSearchParamsModel.fromEntity(tEntity);

      // assert
      expect(result, tModel);
    });

    test('should handle null departure time in JSON', () {
      // arrange
      final jsonWithoutTime = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': null,
        'passengerCount': 2,
        'travelClass': 'economy',
      };

      // act
      final result = FlightSearchParamsModel.fromJson(jsonWithoutTime);

      // assert
      expect(result.departureTime, isNull);
    });

    test('should handle null departure time in model toJson', () {
      // arrange
      final modelWithoutTime = FlightSearchParamsModel(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        departureTime: null,
        passengerCount: 2,
        travelClass: TravelClass.economy,
      );

      // act
      final result = modelWithoutTime.toJson();

      // assert
      expect(result['departureTime'], isNull);
    });

    test('should handle business travel class', () {
      // arrange
      final businessJson = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'business',
      };

      // act
      final result = FlightSearchParamsModel.fromJson(businessJson);

      // assert
      expect(result.travelClass, TravelClass.business);
      expect(result.passengerCount, 1);
    });

    test('should handle first class travel class', () {
      // arrange
      final firstClassJson = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'firstClass',
      };

      // act
      final result = FlightSearchParamsModel.fromJson(firstClassJson);

      // assert
      expect(result.travelClass, TravelClass.firstClass);
    });

    test('should default to economy when travel class is invalid', () {
      // arrange
      final invalidJson = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 2,
        'travelClass': 'invalidClass',
      };

      // act
      final result = FlightSearchParamsModel.fromJson(invalidJson);

      // assert
      expect(result.travelClass, TravelClass.economy);
    });

    test('should parse DateTime strings correctly', () {
      // act
      final result = FlightSearchParamsModel.fromJson(tJson);

      // assert
      expect(result.departureDate, tDepartureDate);
      expect(result.departureTime, tDepartureTime);
      expect(result.departureDate, isA<DateTime>());
      expect(result.departureTime, isA<DateTime>());
    });

    test('should handle different passenger counts', () {
      // arrange
      final singlePassengerJson = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 1,
        'travelClass': 'economy',
      };

      final groupPassengerJson = {
        'departureLocation': 'Cairo',
        'destination': 'London',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 5,
        'travelClass': 'economy',
      };

      // act
      final singleResult = FlightSearchParamsModel.fromJson(singlePassengerJson);
      final groupResult = FlightSearchParamsModel.fromJson(groupPassengerJson);

      // assert
      expect(singleResult.passengerCount, 1);
      expect(groupResult.passengerCount, 5);
    });

    test('should handle different departure and destination locations', () {
      // arrange
      final routeJson = {
        'departureLocation': 'New York',
        'destination': 'Paris',
        'departureDate': tDepartureDate.toIso8601String(),
        'departureTime': tDepartureTime.toIso8601String(),
        'passengerCount': 2,
        'travelClass': 'economy',
      };

      // act
      final result = FlightSearchParamsModel.fromJson(routeJson);

      // assert
      expect(result.departureLocation, 'New York');
      expect(result.destination, 'Paris');
    });

    test('should convert entity with null departure time to model', () {
      // arrange
      final entityWithoutTime = FlightSearchParams(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        departureTime: null,
        passengerCount: 2,
        travelClass: TravelClass.economy,
      );

      // act
      final result = FlightSearchParamsModel.fromEntity(entityWithoutTime);

      // assert
      expect(result.departureTime, isNull);
    });
  });
}
