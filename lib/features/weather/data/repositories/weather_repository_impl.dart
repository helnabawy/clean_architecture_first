import 'package:clean_architecture_first/core/interfaces/base_result.dart';
import 'package:dartz/dartz.dart';

import '../../domain/entities/weather.dart';
import '../../domain/repositories/weather_repository.dart';
import '../datasources/weather_remote_data_source.dart';

class WeatherRepositoryImpl implements WeatherRepository {
  final IWeatherRemoteDataSource remoteDataSource;

  WeatherRepositoryImpl(this.remoteDataSource);

  @override
  Future<Result<Weather>> get(String cityName) async {
    final result = await remoteDataSource.getWeather(cityName);
    return result.fold(
      (failure) => Left(failure),
      (weatherModel) => Right(
        Weather(
          cityName: weatherModel.cityName,
          temperature: weatherModel.temperature,
          description: weatherModel.description,
          humidity: weatherModel.humidity,
          windSpeed: weatherModel.windSpeed,
        ),
      ),
    );
  }
}
