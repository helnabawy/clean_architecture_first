import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wt_mobile/core/auth/auth_service.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';
import 'package:wt_mobile/core/network/dio_client.dart';
import 'package:wt_mobile/features/onboarding/data/datasources/onboarding_local_data_source.dart';
import 'package:wt_mobile/features/onboarding/data/repositories/onboarding_repository_impl.dart';
import 'package:wt_mobile/features/onboarding/domain/repositories/onboarding_repository.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/complete_onboarding.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/get_onboarding_steps.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/skip_onboarding.dart';
import 'package:wt_mobile/features/onboarding/presentation/bloc/onboarding_bloc.dart';
import 'package:wt_mobile/features/weather/data/datasources/weather_remote_data_source.dart';
import 'package:wt_mobile/features/weather/data/repositories/weather_repository_impl.dart';
import 'package:wt_mobile/features/weather/domain/repositories/weather_repository.dart';
import 'package:wt_mobile/features/weather/domain/usecases/get_weather.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_bloc.dart';

final GetIt sl = GetIt.instance;

Future<void> setupServiceLocator() async {
  // Core
  sl.registerLazySingleton<BaseNetworkClient>(() => DioClient());

  // SharedPreferences
  final sharedPreferences = await SharedPreferences.getInstance();
  sl.registerLazySingleton(() => sharedPreferences);

  // Auth
  sl.registerLazySingleton<AuthService>(() => AuthService());

  // Onboarding - Data sources
  sl.registerLazySingleton<OnboardingLocalDataSource>(() => OnboardingLocalDataSource(sl()));

  // Onboarding - Repositories
  sl.registerLazySingleton<OnboardingRepository>(() => OnboardingRepositoryImpl(sl()));

  // Onboarding - Use cases
  sl.registerLazySingleton(() => GetOnboardingStepsUseCase(sl()));
  sl.registerLazySingleton(() => CompleteOnboardingUseCase(sl()));
  sl.registerLazySingleton(() => SkipOnboardingUseCase(sl()));

  // Onboarding - BLoC
  sl.registerFactory(() => OnboardingBloc(getOnboardingSteps: sl(), completeOnboarding: sl(), skipOnboarding: sl()));

  // Weather - Data sources
  sl.registerLazySingleton<IWeatherRemoteDataSource>(() => WeatherRemoteDataSourceImpl(sl()));

  // Weather - Repositories
  sl.registerLazySingleton<WeatherRepository>(() => WeatherRepositoryImpl(sl()));

  // Weather - Use cases
  sl.registerLazySingleton(() => GetWeatherUseCase(sl()));

  // Weather - BLoC
  sl.registerFactory(() => WeatherBloc(sl()));
}
