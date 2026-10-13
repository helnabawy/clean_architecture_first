import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:mocktail/mocktail.dart';

/// Base class for mocking BLoCs using Mocktail
///
/// Extend this class to create mock BLoCs for testing.
///
/// Example:
/// ```dart
/// class MockFlightSearchBloc extends MockBloc<FlightSearchEvent, FlightSearchState>
///     implements FlightSearchBloc {}
/// ```
abstract class MockBloc<E, S> extends Mock implements Bloc<E, S> {}

/// Base class for mocking Cubits using Mocktail
///
/// Extend this class to create mock Cubits for testing.
///
/// Example:
/// ```dart
/// class MockAuthCubit extends MockCubit<AuthState> implements AuthCubit {}
/// ```
abstract class MockCubit<S> extends Mock implements Cubit<S> {}

/// Fake class for generic fallback value
///
/// Use this when you need a simple fallback value for mocktail.
class FakeFallback extends Fake {}
