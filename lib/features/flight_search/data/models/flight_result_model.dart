import '../../domain/entities/flight_result.dart';
import '../../domain/entities/travel_class.dart';

/// Flight result model
///
/// Data model for flight results with JSON serialization
class FlightResultModel {
  final String flightNumber;
  final String airline;
  final String departureLocation;
  final String destination;
  final DateTime departureTime;
  final DateTime arrivalTime;
  final double price;
  final TravelClass travelClass;
  final int availableSeats;

  FlightResultModel({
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

  /// Creates a model from a JSON map
  factory FlightResultModel.fromJson(Map<String, dynamic> json) {
    return FlightResultModel(
      flightNumber: json['flightNumber'] as String,
      airline: json['airline'] as String,
      departureLocation: json['departureLocation'] as String,
      destination: json['destination'] as String,
      departureTime: DateTime.parse(json['departureTime'] as String),
      arrivalTime: DateTime.parse(json['arrivalTime'] as String),
      price: (json['price'] as num).toDouble(),
      travelClass: TravelClass.values.firstWhere(
        (e) => e.name == json['travelClass'],
        orElse: () => TravelClass.economy,
      ),
      availableSeats: json['availableSeats'] as int,
    );
  }

  /// Converts the model to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'flightNumber': flightNumber,
      'airline': airline,
      'departureLocation': departureLocation,
      'destination': destination,
      'departureTime': departureTime.toIso8601String(),
      'arrivalTime': arrivalTime.toIso8601String(),
      'price': price,
      'travelClass': travelClass.name,
      'availableSeats': availableSeats,
    };
  }

  /// Converts the model to a domain entity
  FlightResult toEntity() {
    return FlightResult(
      flightNumber: flightNumber,
      airline: airline,
      departureLocation: departureLocation,
      destination: destination,
      departureTime: departureTime,
      arrivalTime: arrivalTime,
      price: price,
      travelClass: travelClass,
      availableSeats: availableSeats,
    );
  }

  /// Creates a model from a domain entity
  factory FlightResultModel.fromEntity(FlightResult entity) {
    return FlightResultModel(
      flightNumber: entity.flightNumber,
      airline: entity.airline,
      departureLocation: entity.departureLocation,
      destination: entity.destination,
      departureTime: entity.departureTime,
      arrivalTime: entity.arrivalTime,
      price: entity.price,
      travelClass: entity.travelClass,
      availableSeats: entity.availableSeats,
    );
  }

  /// Creates a list of models from a list of entities
  static List<FlightResultModel> fromEntities(List<FlightResult> entities) {
    return entities.map((e) => FlightResultModel.fromEntity(e)).toList();
  }

  /// Creates a list of entities from a list of models
  static List<FlightResult> toEntities(List<FlightResultModel> models) {
    return models.map((m) => m.toEntity()).toList();
  }
}
