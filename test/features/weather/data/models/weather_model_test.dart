import 'package:clean_architecture_first/features/weather/data/models/weather_model.dart';
import 'package:clean_architecture_first/features/weather/domain/entities/weather.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final tWeatherModel = WeatherModel(
    cityName: 'New York',
    temperature: 10.0,
    description: 'clear sky',
    humidity: 65,
    windSpeed: 5.5,
  );

  test('should be a subclass of Weather entity', () async {
    // assert
    expect(tWeatherModel, isA<Weather>());
  });

  group('fromJson', () {
    test('should return a valid model when JSON temperature is an integer', () async {
      // arrange
      final Map<String, dynamic> jsonMap = {
        'name': 'New York',
        'main': {'temp': 10, 'humidity': 65},
        'weather': [
          {'description': 'clear sky'},
        ],
        'wind': {'speed': 5.5},
      };
      // act
      final result = WeatherModel.fromJson(jsonMap);
      // assert
      expect(result, tWeatherModel);
    });

    test('should return a valid model when JSON temperature is a double', () async {
      // arrange
      final Map<String, dynamic> jsonMap = {
        'name': 'New York',
        'main': {'temp': 10.0, 'humidity': 65},
        'weather': [
          {'description': 'clear sky'},
        ],
        'wind': {'speed': 5.5},
      };
      // act
      final result = WeatherModel.fromJson(jsonMap);
      // assert
      expect(result, tWeatherModel);
    });
  });
}
