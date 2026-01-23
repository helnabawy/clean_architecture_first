import 'package:flutter_bloc/flutter_bloc.dart';

import '../../domain/usecases/get_weather.dart';
import 'weather_event.dart';
import 'weather_state.dart';

/// BLoC for managing weather state
class WeatherBloc extends Bloc<WeatherEvent, WeatherState> {
  final GetWeatherUseCase getWeatherUseCase;

  WeatherBloc(this.getWeatherUseCase) : super(WeatherInitial()) {
    on<FetchWeather>((event, emit) async {
      emit(WeatherLoading());
      final result = await getWeatherUseCase(event.cityName);
      result.fold(
        (failure) => emit(WeatherError(failure.message)),
        (weather) => emit(WeatherLoaded(weather)),
      );
    });
  }
}
