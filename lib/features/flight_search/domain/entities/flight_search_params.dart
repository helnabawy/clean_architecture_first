import 'travel_class.dart';

/// Flight search parameters entity
///
/// Contains all the parameters needed to search for flights
class FlightSearchParams {
  /// The departure location (city or airport code)
  final String departureLocation;

  /// The destination location (city or airport code)
  final String destination;

  /// The departure date
  final DateTime departureDate;

  /// Optional departure time
  final DateTime? departureTime;

  /// Number of passengers (1-10)
  final int passengerCount;

  /// Travel class selection
  final TravelClass travelClass;

  const FlightSearchParams({
    required this.departureLocation,
    required this.destination,
    required this.departureDate,
    this.departureTime,
    required this.passengerCount,
    required this.travelClass,
  });

  /// Creates a copy of this entity with the given fields replaced
  ///
  /// Allows for immutable updates to the entity
  FlightSearchParams copyWith({
    String? departureLocation,
    String? destination,
    DateTime? departureDate,
    DateTime? departureTime,
    int? passengerCount,
    TravelClass? travelClass,
  }) {
    return FlightSearchParams(
      departureLocation: departureLocation ?? this.departureLocation,
      destination: destination ?? this.destination,
      departureDate: departureDate ?? this.departureDate,
      departureTime: departureTime ?? this.departureTime,
      passengerCount: passengerCount ?? this.passengerCount,
      travelClass: travelClass ?? this.travelClass,
    );
  }

  /// Converts the entity to a map representation
  ///
  /// Useful for serialization and API requests
  Map<String, dynamic> toMap() {
    return {
      'departureLocation': departureLocation,
      'destination': destination,
      'departureDate': departureDate.toIso8601String(),
      'departureTime': departureTime?.toIso8601String(),
      'passengerCount': passengerCount,
      'travelClass': travelClass.name,
    };
  }

  @override
  String toString() {
    return 'FlightSearchParams('
        'departureLocation: $departureLocation, '
        'destination: $destination, '
        'departureDate: $departureDate, '
        'departureTime: $departureTime, '
        'passengerCount: $passengerCount, '
        'travelClass: $travelClass)';
  }
}
