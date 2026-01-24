import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../flight_search/domain/entities/flight_search_params.dart';
import '../../../flight_search/domain/usecases/search_flights_usecase.dart';
import 'flight_search_event.dart';
import 'flight_search_state.dart';

/// Flight search BLoC
///
/// Manages the state and business logic for flight search functionality
class FlightSearchBloc extends Bloc<FlightSearchEvent, FlightSearchState> {
  final SearchFlightsUseCase _searchFlights;

  FlightSearchBloc(this._searchFlights) : super(const FlightSearchFormState()) {
    on<UpdateDepartureLocation>(_onUpdateDepartureLocation);
    on<UpdateDestination>(_onUpdateDestination);
    on<UpdateDepartureDate>(_onUpdateDepartureDate);
    on<UpdateDepartureTime>(_onUpdateDepartureTime);
    on<UpdatePassengerCount>(_onUpdatePassengerCount);
    on<UpdateTravelClass>(_onUpdateTravelClass);
    on<SearchFlights>(_onSearchFlights);
    on<ResetSearch>(_onResetSearch);
  }

  void _onUpdateDepartureLocation(UpdateDepartureLocation event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(departureLocation: event.location));
    }
  }

  void _onUpdateDestination(UpdateDestination event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(destination: event.destination));
    }
  }

  void _onUpdateDepartureDate(UpdateDepartureDate event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(departureDate: event.date));
    }
  }

  void _onUpdateDepartureTime(UpdateDepartureTime event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(departureTime: event.time));
    }
  }

  void _onUpdatePassengerCount(UpdatePassengerCount event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(passengerCount: event.count));
    }
  }

  void _onUpdateTravelClass(UpdateTravelClass event, Emitter<FlightSearchState> emit) {
    if (state is FlightSearchFormState) {
      final currentState = state as FlightSearchFormState;
      emit(currentState.copyWith(travelClass: event.travelClass));
    }
  }

  Future<void> _onSearchFlights(SearchFlights event, Emitter<FlightSearchState> emit) async {
    if (state is! FlightSearchFormState) {
      return;
    }

    final formState = state as FlightSearchFormState;

    if (!formState.isValid) {
      emit(const FlightSearchError('Please fill in all required fields'));
      emit(formState);
      return;
    }

    emit(const FlightSearchLoading());

    try {
      final params = FlightSearchParams(
        departureLocation: formState.departureLocation,
        destination: formState.destination,
        departureDate: formState.departureDate!,
        departureTime: formState.departureTime,
        passengerCount: formState.passengerCount,
        travelClass: formState.travelClass,
      );

      final result = await _searchFlights(params);

      result.fold(
        (failure) {
          emit(FlightSearchError(failure.message));
          emit(formState);
        },
        (flights) {
          emit(FlightSearchLoaded(flights));
        },
      );
    } catch (e) {
      emit(FlightSearchError('An unexpected error occurred: $e'));
      emit(formState);
    }
  }

  void _onResetSearch(ResetSearch event, Emitter<FlightSearchState> emit) {
    emit(const FlightSearchFormState());
  }
}
