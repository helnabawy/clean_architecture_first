import '../../../flight_search/domain/entities/travel_class.dart';

/// Booking entity
///
/// Represents a flight booking made by a user
class Booking {
  /// Unique booking reference code
  final String bookingReference;

  /// Flight number
  final String flightNumber;

  /// Airline name
  final String airline;

  /// Departure location (city or airport code)
  final String departureLocation;

  /// Destination location (city or airport code)
  final String destination;

  /// Departure date and time
  final DateTime departureDate;

  /// Arrival date and time
  final DateTime arrivalDate;

  /// Number of passengers
  final int passengerCount;

  /// Travel class
  final TravelClass travelClass;

  /// Total price paid
  final double totalPrice;

  /// Booking status
  final BookingStatus status;

  const Booking({
    required this.bookingReference,
    required this.flightNumber,
    required this.airline,
    required this.departureLocation,
    required this.destination,
    required this.departureDate,
    required this.arrivalDate,
    required this.passengerCount,
    required this.travelClass,
    required this.totalPrice,
    required this.status,
  });

  /// Gets flight duration
  ///
  /// Returns the duration of the flight
  Duration get duration {
    return arrivalDate.difference(departureDate);
  }

  /// Checks if the booking is upcoming
  ///
  /// Returns true if the departure date is in the future
  bool get isUpcoming {
    return departureDate.isAfter(DateTime.now());
  }

  /// Checks if the booking is past
  ///
  /// Returns true if the departure date has passed
  bool get isPast {
    return departureDate.isBefore(DateTime.now());
  }

  @override
  String toString() {
    return 'Booking('
        'bookingReference: $bookingReference, '
        'flightNumber: $flightNumber, '
        'airline: $airline, '
        'departureLocation: $departureLocation, '
        'destination: $destination, '
        'departureDate: $departureDate, '
        'arrivalDate: $arrivalDate, '
        'passengerCount: $passengerCount, '
        'travelClass: $travelClass, '
        'totalPrice: $totalPrice, '
        'status: $status)';
  }
}

/// Booking status enumeration
///
/// Represents the current status of a booking
enum BookingStatus {
  /// Booking is confirmed and active
  confirmed,

  /// Booking is pending confirmation
  pending,

  /// Booking has been cancelled
  cancelled,

  /// Flight has been completed
  completed;

  /// Gets the display name for the booking status
  ///
  /// Returns a human-readable string representation
  String get displayName {
    switch (this) {
      case BookingStatus.confirmed:
        return 'Confirmed';
      case BookingStatus.pending:
        return 'Pending';
      case BookingStatus.cancelled:
        return 'Cancelled';
      case BookingStatus.completed:
        return 'Completed';
    }
  }

  /// Gets the color associated with the booking status
  ///
  /// Returns a color code representing the status
  int get colorCode {
    switch (this) {
      case BookingStatus.confirmed:
        return 0xFF4CAF50; // Green
      case BookingStatus.pending:
        return 0xFFFF9800; // Orange
      case BookingStatus.cancelled:
        return 0xFFF44336; // Red
      case BookingStatus.completed:
        return 0xFF9E9E9E; // Grey
    }
  }
}
