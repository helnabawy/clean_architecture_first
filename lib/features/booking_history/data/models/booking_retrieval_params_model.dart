import '../../domain/entities/booking_retrieval_params.dart';

/// Booking retrieval parameters model
///
/// Data model for booking retrieval parameters with JSON serialization
class BookingRetrievalParamsModel {
  final String bookingReference;
  final String emailOrPhone;

  BookingRetrievalParamsModel({required this.bookingReference, required this.emailOrPhone});

  /// Creates a model from a JSON map
  factory BookingRetrievalParamsModel.fromJson(Map<String, dynamic> json) {
    return BookingRetrievalParamsModel(
      bookingReference: json['bookingReference'] as String,
      emailOrPhone: json['emailOrPhone'] as String,
    );
  }

  /// Converts model to a JSON map
  Map<String, dynamic> toJson() {
    return {'bookingReference': bookingReference, 'emailOrPhone': emailOrPhone};
  }

  /// Converts model to a domain entity
  BookingRetrievalParams toEntity() {
    return BookingRetrievalParams(bookingReference: bookingReference, emailOrPhone: emailOrPhone);
  }

  /// Creates a model from a domain entity
  factory BookingRetrievalParamsModel.fromEntity(BookingRetrievalParams entity) {
    return BookingRetrievalParamsModel(bookingReference: entity.bookingReference, emailOrPhone: entity.emailOrPhone);
  }
}
