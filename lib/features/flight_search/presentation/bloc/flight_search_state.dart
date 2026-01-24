import 'package:equatable/equatable.dart';

import '../../../flight_search/domain/entities/flight_result.dart';
import '../../../flight_search/domain/entities/travel_class.dart';

/// Flight search BLoC states
///
/// Defines all possible states for FlightSearchBloc
abstract class FlightSearchState extends Equatable {
  const FlightSearchState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class FlightSearchInitial extends FlightSearchState {
  const FlightSearchInitial();
}

/// Loading state
class FlightSearchLoading extends FlightSearchState {
  const FlightSearchLoading();
}

/// Loaded state with flight results
class FlightSearchLoaded extends FlightSearchState {
  final List<FlightResult> flights;

  const FlightSearchLoaded(this.flights);

  @override
  List<Object?> get props => [flights];
}

/// Error state
class FlightSearchError extends FlightSearchState {
  final String message;

  const FlightSearchError(this.message);

  @override
  List<Object?> get props => [message];
}

/// Form state for managing search form inputs
class FlightSearchFormState extends FlightSearchState {
  final String departureLocation;
  final String destination;
  final DateTime? departureDate;
  final DateTime? departureTime;
  final int passengerCount;
  final TravelClass travelClass;

  const FlightSearchFormState({
    this.departureLocation = '',
    this.destination = '',
    this.departureDate,
    this.departureTime,
    this.passengerCount = 1,
    this.travelClass = TravelClass.economy,
  });

  /// Creates a copy with the given fields replaced
  FlightSearchFormState copyWith({
    String? departureLocation,
    String? destination,
    DateTime? departureDate,
    DateTime? departureTime,
    int? passengerCount,
    TravelClass? travelClass,
  }) {
    return FlightSearchFormState(
      departureLocation: departureLocation ?? this.departureLocation,
      destination: destination ?? this.destination,
      departureDate: departureDate ?? this.departureDate,
      departureTime: departureTime ?? this.departureTime,
      passengerCount: passengerCount ?? this.passengerCount,
      travelClass: travelClass ?? this.travelClass,
    );
  }

  /// Checks if the form is valid
  bool get isValid {
    return departureLocation.isNotEmpty && destination.isNotEmpty && departureDate != null && passengerCount > 0;
  }

  @override
  List<Object?> get props => [
    departureLocation,
    destination,
    departureDate,
    departureTime,
    passengerCount,
    travelClass,
  ];
}
