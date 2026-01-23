import 'package:wt_mobile/core/network/dio_client.dart';
import 'package:wt_mobile/features/weather/domain/repositories/weather_repository.dart';
import 'package:wt_mobile/features/weather/domain/usecases/get_weather.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:mockito/annotations.dart';

@GenerateMocks([DioClient, WeatherRepository, GetWeatherUseCase, WeatherBloc])
void main() {}
