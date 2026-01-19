import 'package:dartz/dartz.dart';
import 'package:wt_mobile/core/constants/app_constants.dart';
import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';
import 'package:wt_mobile/features/weather/data/models/weather_model.dart';

abstract class IWeatherRemoteDataSource {
  Future<Result<WeatherModel>> getWeather(String cityName);
}

class WeatherRemoteDataSourceImpl implements IWeatherRemoteDataSource {
  final BaseNetworkClient networkClient;
  WeatherRemoteDataSourceImpl(this.networkClient);

  @override
  Future<Result<WeatherModel>> getWeather(String cityName) async {
    final responseResult = await networkClient.get(
      'https://api.openweathermap.org/data/2.5/weather',
      queryParameters: {'q': cityName, 'appid': AppConstants.weatherApiKey, 'units': 'metric'},
    );

    return responseResult.fold((failure) => Left(failure), (response) {
      final weather = WeatherModel.fromJson(response.data);
      return Right(weather);
    });
  }
}
