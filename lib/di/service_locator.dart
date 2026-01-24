import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wt_mobile/core/auth/auth_service.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';
import 'package:wt_mobile/core/network/dio_client.dart';
import 'package:wt_mobile/features/booking_history/data/datasources/booking_remote_data_source.dart';
import 'package:wt_mobile/features/booking_history/data/repositories/booking_repository_impl.dart';
import 'package:wt_mobile/features/booking_history/domain/repositories/booking_repository.dart';
import 'package:wt_mobile/features/booking_history/domain/usecases/get_booking_history_usecase.dart';
import 'package:wt_mobile/features/booking_history/presentation/bloc/booking_history_bloc.dart';
import 'package:wt_mobile/features/flight_search/data/datasources/flight_search_remote_data_source.dart';
import 'package:wt_mobile/features/flight_search/data/repositories/flight_search_repository_impl.dart';
import 'package:wt_mobile/features/flight_search/domain/repositories/flight_search_repository.dart';
import 'package:wt_mobile/features/flight_search/domain/usecases/search_flights_usecase.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_bloc.dart';
import 'package:wt_mobile/features/onboarding/data/datasources/onboarding_local_data_source.dart';
import 'package:wt_mobile/features/onboarding/data/repositories/onboarding_repository_impl.dart';
import 'package:wt_mobile/features/onboarding/domain/repositories/onboarding_repository.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/complete_onboarding.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/get_onboarding_steps.dart';
import 'package:wt_mobile/features/onboarding/domain/usecases/skip_onboarding.dart';
import 'package:wt_mobile/features/onboarding/presentation/bloc/onboarding_bloc.dart';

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

  // Flight Search - Data sources
  sl.registerLazySingleton<FlightSearchRemoteDataSource>(() => FlightSearchRemoteDataSourceImpl(sl()));

  // Flight Search - Repositories
  sl.registerLazySingleton<FlightSearchRepository>(() => FlightSearchRepositoryImpl(sl()));

  // Flight Search - Use cases
  sl.registerLazySingleton(() => SearchFlightsUseCase(sl()));

  // Flight Search - BLoC
  sl.registerFactory(() => FlightSearchBloc(sl()));

  // Booking History - Data sources
  sl.registerLazySingleton<BookingRemoteDataSource>(() => BookingRemoteDataSourceImpl(sl()));

  // Booking History - Repositories
  sl.registerLazySingleton<BookingRepository>(() => BookingRepositoryImpl(sl()));

  // Booking History - Use cases
  sl.registerLazySingleton(() => GetBookingHistoryUseCase(sl()));

  // Booking History - BLoC
  sl.registerFactory(() => BookingHistoryBloc(sl()));
}
