/// Booking retrieval parameters entity
///
/// Contains the parameters needed to retrieve booking history
class BookingRetrievalParams {
  /// The booking reference code
  final String bookingReference;

  /// The email or phone number associated with the booking
  final String emailOrPhone;

  const BookingRetrievalParams({required this.bookingReference, required this.emailOrPhone});

  /// Creates a copy of this entity with the given fields replaced
  ///
  /// Allows for immutable updates to the entity
  BookingRetrievalParams copyWith({String? bookingReference, String? emailOrPhone}) {
    return BookingRetrievalParams(
      bookingReference: bookingReference ?? this.bookingReference,
      emailOrPhone: emailOrPhone ?? this.emailOrPhone,
    );
  }

  /// Converts the entity to a map representation
  ///
  /// Useful for serialization and API requests
  Map<String, dynamic> toMap() {
    return {'bookingReference': bookingReference, 'emailOrPhone': emailOrPhone};
  }

  @override
  String toString() {
    return 'BookingRetrievalParams('
        'bookingReference: $bookingReference, '
        'emailOrPhone: $emailOrPhone)';
  }
}
