import '../../domain/entities/flight_search_params.dart';
import '../../domain/entities/travel_class.dart';

/// Flight search parameters model
///
/// Data model for flight search parameters with JSON serialization
class FlightSearchParamsModel {
  final String departureLocation;
  final String destination;
  final DateTime departureDate;
  final DateTime? departureTime;
  final int passengerCount;
  final TravelClass travelClass;

  FlightSearchParamsModel({
    required this.departureLocation,
    required this.destination,
    required this.departureDate,
    this.departureTime,
    required this.passengerCount,
    required this.travelClass,
  });

  /// Creates a model from a JSON map
  factory FlightSearchParamsModel.fromJson(Map<String, dynamic> json) {
    return FlightSearchParamsModel(
      departureLocation: json['departureLocation'] as String,
      destination: json['destination'] as String,
      departureDate: DateTime.parse(json['departureDate'] as String),
      departureTime: json['departureTime'] != null ? DateTime.parse(json['departureTime'] as String) : null,
      passengerCount: json['passengerCount'] as int,
      travelClass: TravelClass.values.firstWhere(
        (e) => e.name == json['travelClass'],
        orElse: () => TravelClass.economy,
      ),
    );
  }

  /// Converts the model to a JSON map
  Map<String, dynamic> toJson() {
    return {
      'departureLocation': departureLocation,
      'destination': destination,
      'departureDate': departureDate.toIso8601String(),
      'departureTime': departureTime?.toIso8601String(),
      'passengerCount': passengerCount,
      'travelClass': travelClass.name,
    };
  }

  /// Converts the model to a domain entity
  FlightSearchParams toEntity() {
    return FlightSearchParams(
      departureLocation: departureLocation,
      destination: destination,
      departureDate: departureDate,
      departureTime: departureTime,
      passengerCount: passengerCount,
      travelClass: travelClass,
    );
  }

  /// Creates a model from a domain entity
  factory FlightSearchParamsModel.fromEntity(FlightSearchParams entity) {
    return FlightSearchParamsModel(
      departureLocation: entity.departureLocation,
      destination: entity.destination,
      departureDate: entity.departureDate,
      departureTime: entity.departureTime,
      passengerCount: entity.passengerCount,
      travelClass: entity.travelClass,
    );
  }
}
