import 'package:equatable/equatable.dart';

import '../../domain/entities/weather.dart';

/// Base class for all weather states
abstract class WeatherState extends Equatable {
  const WeatherState();

  @override
  List<Object> get props => [];
}

/// Initial state when no weather data has been fetched
class WeatherInitial extends WeatherState {}

/// Loading state while fetching weather data
class WeatherLoading extends WeatherState {}

/// Loaded state containing the fetched weather data
class WeatherLoaded extends WeatherState {
  final Weather weather;
  const WeatherLoaded(this.weather);

  @override
  List<Object> get props => [weather];
}

/// Error state containing the error message
class WeatherError extends WeatherState {
  final String message;
  const WeatherError(this.message);

  @override
  List<Object> get props => [message];
}
