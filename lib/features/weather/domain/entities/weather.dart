import 'package:equatable/equatable.dart';

/// Weather entity representing weather data for a city
class Weather extends Equatable {
  final String cityName;
  final double temperature;
  final String description;
  final int humidity;
  final double windSpeed;

  const Weather({
    required this.cityName,
    required this.temperature,
    required this.description,
    required this.humidity,
    required this.windSpeed,
  });

  @override
  List<Object?> get props => [cityName, temperature, description, humidity, windSpeed];
}
