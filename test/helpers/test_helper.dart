import 'package:clean_architecture_first/core/network/dio_client.dart';
import 'package:clean_architecture_first/features/weather/domain/repositories/weather_repository.dart';
import 'package:clean_architecture_first/features/weather/domain/usecases/get_weather.dart';
import 'package:mockito/annotations.dart';

@GenerateMocks([DioClient, WeatherRepository, GetWeatherUseCase])
void main() {}
