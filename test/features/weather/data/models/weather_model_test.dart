import 'package:clean_architecture_first/features/weather/data/models/weather_model.dart';
import 'package:clean_architecture_first/features/weather/domain/entities/weather.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final tWeatherModel = WeatherModel(cityName: 'New York', temperature: 10.0, description: 'clear sky');

  test('should be a subclass of Weather entity', () async {
    // assert
    expect(tWeatherModel, isA<Weather>());
  });

  group('fromJson', () {
    test('should return a valid model when the JSON temperature is an integer', () async {
      // arrange
      final Map<String, dynamic> jsonMap = {
        'name': 'New York',
        'main': {'temp': 10},
        'weather': [
          {'description': 'clear sky'},
        ],
      };
      // act
      final result = WeatherModel.fromJson(jsonMap);
      // assert
      expect(result, tWeatherModel);
    });

    test('should return a valid model when the JSON temperature is a double', () async {
      // arrange
      final Map<String, dynamic> jsonMap = {
        'name': 'New York',
        'main': {'temp': 10.0},
        'weather': [
          {'description': 'clear sky'},
        ],
      };
      // act
      final result = WeatherModel.fromJson(jsonMap);
      // assert
      expect(result, tWeatherModel);
    });
  });
}
