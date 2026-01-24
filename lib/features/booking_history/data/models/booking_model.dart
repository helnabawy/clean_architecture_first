import '../../../flight_search/domain/entities/travel_class.dart';
import '../../domain/entities/booking.dart';

/// Booking model
///
/// Data model for bookings with JSON serialization
class BookingModel {
  final String bookingReference;
  final String flightNumber;
  final String airline;
  final String departureLocation;
  final String destination;
  final DateTime departureDate;
  final DateTime arrivalDate;
  final int passengerCount;
  final TravelClass travelClass;
  final double totalPrice;
  final BookingStatus status;

  BookingModel({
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

  /// Creates a model from a JSON map
  factory BookingModel.fromJson(Map<String, dynamic> json) {
    return BookingModel(
      bookingReference: json['bookingReference'] as String,
      flightNumber: json['flightNumber'] as String,
      airline: json['airline'] as String,
      departureLocation: json['departureLocation'] as String,
      destination: json['destination'] as String,
      departureDate: DateTime.parse(json['departureDate'] as String),
      arrivalDate: DateTime.parse(json['arrivalDate'] as String),
      passengerCount: json['passengerCount'] as int,
      travelClass: TravelClass.values.firstWhere(
        (e) => e.name == json['travelClass'],
        orElse: () => TravelClass.economy,
      ),
      totalPrice: (json['totalPrice'] as num).toDouble(),
      status: BookingStatus.values.firstWhere((e) => e.name == json['status'], orElse: () => BookingStatus.pending),
    );
  }

  /// Converts model to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'bookingReference': bookingReference,
      'flightNumber': flightNumber,
      'airline': airline,
      'departureLocation': departureLocation,
      'destination': destination,
      'departureDate': departureDate.toIso8601String(),
      'arrivalDate': arrivalDate.toIso8601String(),
      'passengerCount': passengerCount,
      'travelClass': travelClass.name,
      'totalPrice': totalPrice,
      'status': status.name,
    };
  }

  /// Converts model to a domain entity
  Booking toEntity() {
    return Booking(
      bookingReference: bookingReference,
      flightNumber: flightNumber,
      airline: airline,
      departureLocation: departureLocation,
      destination: destination,
      departureDate: departureDate,
      arrivalDate: arrivalDate,
      passengerCount: passengerCount,
      travelClass: travelClass,
      totalPrice: totalPrice,
      status: status,
    );
  }

  /// Creates a model from a domain entity
  factory BookingModel.fromEntity(Booking entity) {
    return BookingModel(
      bookingReference: entity.bookingReference,
      flightNumber: entity.flightNumber,
      airline: entity.airline,
      departureLocation: entity.departureLocation,
      destination: entity.destination,
      departureDate: entity.departureDate,
      arrivalDate: entity.arrivalDate,
      passengerCount: entity.passengerCount,
      travelClass: entity.travelClass,
      totalPrice: entity.totalPrice,
      status: entity.status,
    );
  }

  /// Creates a list of models from a list of entities
  static List<BookingModel> fromEntities(List<Booking> entities) {
    return entities.map((e) => BookingModel.fromEntity(e)).toList();
  }

  /// Creates a list of entities from a list of models
  static List<Booking> toEntities(List<BookingModel> models) {
    return models.map((m) => m.toEntity()).toList();
  }
}
