import 'package:clean_architecture_first/core/network/failure.dart';
import 'package:clean_architecture_first/features/weather/data/datasources/weather_remote_data_source.dart';
import 'package:clean_architecture_first/features/weather/data/models/weather_model.dart';
import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mockito/mockito.dart';

import '../../../../helpers/json_reader.dart';
import '../../../../helpers/test_helper.mocks.dart';

void main() {
  late MockDioClient mockDioClient;
  late WeatherRemoteDataSourceImpl dataSource;

  setUp(() {
    // Initialize dotenv for tests
    dotenv.testLoad(
      fileInput: '''
WEATHER_API_KEY=test_api_key
''',
    );
    mockDioClient = MockDioClient();
    dataSource = WeatherRemoteDataSourceImpl(mockDioClient);
  });

  group('getWeather', () {
    final tCityName = 'New York';
    final tWeatherModel = WeatherModel.fromJson(readJson('helpers/dummy_data/dummy_weather_response.json'));

    test('should return Right with weather model when response code is 200', () async {
      // arrange
      when(mockDioClient.get(any, queryParameters: anyNamed('queryParameters'))).thenAnswer(
        (_) async => Right(
          Response(
            data: readJson('helpers/dummy_data/dummy_weather_response.json'),
            statusCode: 200,
            requestOptions: RequestOptions(path: ''),
          ),
        ),
      );

      // act
      final result = await dataSource.getWeather(tCityName);

      // assert
      expect(result.isRight(), true);
      result.fold((failure) => fail('Should return Right'), (weather) => expect(weather, equals(tWeatherModel)));
    });

    test('should return Left with NetworkFailure when DioException is thrown', () async {
      // arrange
      when(
        mockDioClient.get(any, queryParameters: anyNamed('queryParameters')),
      ).thenAnswer((_) async => const Left(NetworkFailure('Network error')));

      // act
      final result = await dataSource.getWeather(tCityName);

      // assert
      expect(result.isLeft(), true);
      result.fold((failure) => expect(failure, isA<NetworkFailure>()), (_) => fail('Should return Left'));
    });

    test('should return Left with ServerFailure on 500 error', () async {
      // arrange
      when(
        mockDioClient.get(any, queryParameters: anyNamed('queryParameters')),
      ).thenAnswer((_) async => const Left(ServerFailure('Internal Server Error', 500)));

      // act
      final result = await dataSource.getWeather(tCityName);

      // assert
      expect(result.isLeft(), true);
      result.fold((failure) {
        expect(failure, isA<ServerFailure>());
        expect(failure.message, contains('Internal Server Error'));
        expect(failure.statusCode, 500);
      }, (_) => fail('Should return Left'));
    });

    test('should handle network timeout errors', () async {
      // arrange
      when(
        mockDioClient.get(any, queryParameters: anyNamed('queryParameters')),
      ).thenAnswer((_) async => const Left(NetworkFailure('Connection timeout')));

      // act
      final result = await dataSource.getWeather(tCityName);

      // assert
      expect(result.isLeft(), true);
      result.fold((failure) => expect(failure, isA<NetworkFailure>()), (_) => fail('Should return Left'));
    });
  });
}
