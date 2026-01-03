import 'package:clean_architecture_first/core/auth/auth_service.dart';
import 'package:clean_architecture_first/core/network/base_network_client.dart';
import 'package:clean_architecture_first/core/network/dio_client.dart';
import 'package:clean_architecture_first/features/weather/data/datasources/weather_remote_data_source.dart';
import 'package:clean_architecture_first/features/weather/data/repositories/weather_repository_impl.dart';
import 'package:clean_architecture_first/features/weather/domain/repositories/weather_repository.dart';
import 'package:clean_architecture_first/features/weather/domain/usecases/get_weather.dart';
import 'package:clean_architecture_first/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:get_it/get_it.dart';

final GetIt sl = GetIt.instance;

void setupServiceLocator() {
  // BLoC
  sl.registerFactory(() => WeatherBloc(sl()));

  // Use cases
  sl.registerLazySingleton(() => GetWeatherUseCase(sl()));

  // Repositories
  sl.registerLazySingleton<WeatherRepository>(() => WeatherRepositoryImpl(sl()));

  // Data sources
  sl.registerLazySingleton<IWeatherRemoteDataSource>(() => WeatherRemoteDataSourceImpl(sl()));

  // Core
  sl.registerLazySingleton<BaseNetworkClient>(() => DioClient());

  // Auth
  sl.registerLazySingleton<AuthService>(() => AuthService());
}
