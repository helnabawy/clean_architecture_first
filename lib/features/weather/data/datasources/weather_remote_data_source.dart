import 'package:clean_architecture_first/core/constants/app_constants.dart';
import 'package:clean_architecture_first/core/interfaces/base_result.dart';
import 'package:clean_architecture_first/core/network/dio_client.dart';
import 'package:clean_architecture_first/features/weather/data/models/weather_model.dart';
import 'package:clean_architecture_first/features/weather/domain/entities/weather.dart';

abstract class IWeatherRemoteDataSource {
  Future<Result<Weather>> getWeather(String cityName);
}

class WeatherRemoteDataSourceImpl implements IWeatherRemoteDataSource {
  WeatherRemoteDataSourceImpl();

  @override
  Future<Result<WeatherModel>> getWeather(String cityName) async {
    try {
      final response = await DioClient().get(
        'https://api.openweathermap.org/data/2.5/weather',
        queryParameters: {'q': cityName, 'appid': AppConstants.weatherApiKey, 'units': 'metric'},
      );
      final weather = WeatherModel.fromJson(response.data);
      return Result.success(weather);
    } catch (e) {
      return Result.failure(Exception(e.toString()));
    }
  }
}
