import 'package:clean_architecture_first/core/interfaces/base_result.dart';
import 'package:clean_architecture_first/core/interfaces/base_use_case.dart';

import '../entities/weather.dart';
import '../repositories/weather_repository.dart';

class GetWeatherUseCase extends BaseUseCase<Weather, String> {
  final WeatherRepository repository;

  GetWeatherUseCase(this.repository);

  @override
  Future<Result<Weather>> call(String cityName) {
    return repository.get(cityName);
  }
}
