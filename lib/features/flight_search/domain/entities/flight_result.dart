import 'travel_class.dart';

/// Flight result entity
///
/// Represents a flight found during a search operation
class FlightResult {
  /// Unique flight number
  final String flightNumber;

  /// Airline name
  final String airline;

  /// Departure location (city or airport code)
  final String departureLocation;

  /// Destination location (city or airport code)
  final String destination;

  /// Departure date and time
  final DateTime departureTime;

  /// Arrival date and time
  final DateTime arrivalTime;

  /// Price per passenger
  final double price;

  /// Travel class
  final TravelClass travelClass;

  /// Number of available seats
  final int availableSeats;

  const FlightResult({
    required this.flightNumber,
    required this.airline,
    required this.departureLocation,
    required this.destination,
    required this.departureTime,
    required this.arrivalTime,
    required this.price,
    required this.travelClass,
    required this.availableSeats,
  });

  /// Calculates total price for given number of passengers
  ///
  /// [passengers] - Number of passengers
  /// Returns total price
  double totalPrice(int passengers) {
    return price * passengers;
  }

  /// Gets flight duration
  ///
  /// Returns the duration of the flight
  Duration get duration {
    return arrivalTime.difference(departureTime);
  }

  /// Checks if seats are available for given number of passengers
  ///
  /// [passengers] - Number of passengers needed
  /// Returns true if enough seats are available
  bool hasSeatsAvailable(int passengers) {
    return availableSeats >= passengers;
  }

  @override
  String toString() {
    return 'FlightResult('
        'flightNumber: $flightNumber, '
        'airline: $airline, '
        'departureLocation: $departureLocation, '
        'destination: $destination, '
        'departureTime: $departureTime, '
        'arrivalTime: $arrivalTime, '
        'price: $price, '
        'travelClass: $travelClass, '
        'availableSeats: $availableSeats)';
  }
}
