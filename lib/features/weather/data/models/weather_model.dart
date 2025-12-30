import '../../domain/entities/weather.dart';

class WeatherModel extends Weather {
  WeatherModel({required super.cityName, required super.temperature, required super.description});

  factory WeatherModel.fromJson(Map<String, dynamic> json) {
    return WeatherModel(
      cityName: json['name'],
      temperature: (json['main']['temp'] as num).toDouble(),
      description: json['weather'][0]['description'],
    );
  }
}
