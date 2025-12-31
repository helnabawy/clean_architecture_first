import 'package:clean_architecture_first/features/weather/data/datasources/weather_remote_data_source.dart';
import 'package:clean_architecture_first/features/weather/data/models/weather_model.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mockito/mockito.dart';

import '../../../../helpers/json_reader.dart';
import '../../../../helpers/test_helper.mocks.dart';

void main() {
  late MockDioClient mockDioClient;
  late WeatherRemoteDataSourceImpl dataSource;

  setUp(() {
    mockDioClient = MockDioClient();
    dataSource = WeatherRemoteDataSourceImpl(mockDioClient);
  });

  group('getWeather', () {
    final tCityName = 'New York';
    final tWeatherModel = WeatherModel.fromJson(readJson('helpers/dummy_data/dummy_weather_response.json'));

    test('should return weather model when the response code is 200', () async {
      // arrange
      when(mockDioClient.get(any, queryParameters: anyNamed('queryParameters'))).thenAnswer(
        (_) async => Response(
          data: readJson('helpers/dummy_data/dummy_weather_response.json'),
          statusCode: 200,
          requestOptions: RequestOptions(path: ''),
        ),
      );

      // act
      final result = await dataSource.getWeather(tCityName);

      // assert
      expect(result, equals(tWeatherModel));
    });

    test('should throw a server exception when the response code is 404 or other', () async {
      // arrange
      when(mockDioClient.get(any, queryParameters: anyNamed('queryParameters'))).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: ''),
          response: Response(
            data: 'Not found',
            statusCode: 404,
            requestOptions: RequestOptions(path: ''),
          ),
        ),
      );

      // act
      final call = dataSource.getWeather(tCityName);

      // assert
      expect(() => call, throwsA(isA<DioException>()));
    });
  });
}
