import 'package:clean_architecture_first/core/network/failure.dart';
import 'package:clean_architecture_first/features/weather/domain/entities/weather.dart';
import 'package:clean_architecture_first/features/weather/domain/usecases/get_weather.dart';
import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mockito/mockito.dart';

import '../../../../helpers/test_helper.mocks.dart';

void main() {
  late GetWeatherUseCase usecase;
  late MockWeatherRepository mockWeatherRepository;

  setUp(() {
    mockWeatherRepository = MockWeatherRepository();
    usecase = GetWeatherUseCase(mockWeatherRepository);
  });

  final tWeather = Weather(
    cityName: 'New York',
    temperature: 10.0,
    description: 'clear sky',
    humidity: 65,
    windSpeed: 5.5,
  );
  final tCityName = 'New York';

  test('should get weather for city from repository', () async {
    // arrange
    when(mockWeatherRepository.get(tCityName)).thenAnswer((_) async => Right(tWeather));
    // act
    final result = await usecase(tCityName);
    // assert
    expect(result, Right(tWeather));
    verify(mockWeatherRepository.get(tCityName));
    verifyNoMoreInteractions(mockWeatherRepository);
  });

  test('should return a failure when repository fails', () async {
    // arrange
    when(mockWeatherRepository.get(tCityName)).thenAnswer((_) async => const Left(ServerFailure('error', 0)));
    // act
    final result = await usecase(tCityName);
    // assert
    expect(result, const Left(ServerFailure('error', 0)));
    verify(mockWeatherRepository.get(tCityName));
    verifyNoMoreInteractions(mockWeatherRepository);
  });
}
