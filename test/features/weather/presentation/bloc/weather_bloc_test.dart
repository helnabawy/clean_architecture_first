import 'package:bloc_test/bloc_test.dart';
import 'package:clean_architecture_first/core/network/failure.dart';
import 'package:clean_architecture_first/features/weather/domain/entities/weather.dart';
import 'package:clean_architecture_first/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mockito/mockito.dart';

import '../../../../helpers/test_helper.mocks.dart';

void main() {
  late MockGetWeatherUseCase mockGetWeatherUseCase;
  late WeatherBloc weatherBloc;

  setUp(() {
    mockGetWeatherUseCase = MockGetWeatherUseCase();
    weatherBloc = WeatherBloc(mockGetWeatherUseCase);
  });

  final tWeather = Weather(
    cityName: 'New York',
    temperature: 10.0,
    description: 'clear sky',
    humidity: 65,
    windSpeed: 5.5,
  );
  final tCityName = 'New York';

  test('initial state should be WeatherInitial', () {
    expect(weatherBloc.state, equals(WeatherInitial()));
  });

  blocTest<WeatherBloc, WeatherState>(
    'should emit [WeatherLoading, WeatherLoaded] when data is gotten successfully',
    build: () {
      when(mockGetWeatherUseCase(tCityName)).thenAnswer((_) async => Right(tWeather));
      return weatherBloc;
    },
    act: (bloc) => bloc.add(FetchWeather(tCityName)),
    expect: () => [WeatherLoading(), WeatherLoaded(tWeather)],
  );

  blocTest<WeatherBloc, WeatherState>(
    'should emit [WeatherLoading, WeatherError] when getting data fails',
    build: () {
      when(mockGetWeatherUseCase(tCityName)).thenAnswer((_) async => const Left(ServerFailure('error', 0)));
      return weatherBloc;
    },
    act: (bloc) => bloc.add(FetchWeather(tCityName)),
    expect: () => [WeatherLoading(), WeatherError('error')],
  );
}
