import 'package:clean_architecture_first/core/interfaces/base_params.dart';
import 'package:clean_architecture_first/core/interfaces/base_result.dart';

import '../../domain/entities/weather.dart';
import '../../domain/repositories/weather_repository.dart';
import '../datasources/weather_remote_data_source.dart';

class WeatherRepositoryImpl implements WeatherRepository {
  final IWeatherRemoteDataSource remoteDataSource;

  WeatherRepositoryImpl(this.remoteDataSource);

  @override
  Future<Result<Weather>> get(BaseParams params) {
    return remoteDataSource.getWeather(params.data['cityName']);
  }
}
