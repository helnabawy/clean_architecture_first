import 'package:equatable/equatable.dart';

import '../../../flight_search/domain/entities/travel_class.dart';

/// Flight search BLoC events
///
/// Defines all events that can be dispatched to the FlightSearchBloc
abstract class FlightSearchEvent extends Equatable {
  const FlightSearchEvent();

  @override
  List<Object?> get props => [];
}

/// Event to update the departure location
class UpdateDepartureLocation extends FlightSearchEvent {
  final String location;

  const UpdateDepartureLocation(this.location);

  @override
  List<Object?> get props => [location];
}

/// Event to update the destination
class UpdateDestination extends FlightSearchEvent {
  final String destination;

  const UpdateDestination(this.destination);

  @override
  List<Object?> get props => [destination];
}

/// Event to update the departure date
class UpdateDepartureDate extends FlightSearchEvent {
  final DateTime date;

  const UpdateDepartureDate(this.date);

  @override
  List<Object?> get props => [date];
}

/// Event to update the departure time
class UpdateDepartureTime extends FlightSearchEvent {
  final DateTime? time;

  const UpdateDepartureTime(this.time);

  @override
  List<Object?> get props => [time];
}

/// Event to update the passenger count
class UpdatePassengerCount extends FlightSearchEvent {
  final int count;

  const UpdatePassengerCount(this.count);

  @override
  List<Object?> get props => [count];
}

/// Event to update the travel class
class UpdateTravelClass extends FlightSearchEvent {
  final TravelClass travelClass;

  const UpdateTravelClass(this.travelClass);

  @override
  List<Object?> get props => [travelClass];
}

/// Event to trigger flight search
class SearchFlights extends FlightSearchEvent {
  const SearchFlights();
}

/// Event to reset the search form
class ResetSearch extends FlightSearchEvent {
  const ResetSearch();
}
