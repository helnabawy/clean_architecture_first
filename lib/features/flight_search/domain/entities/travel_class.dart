/// Travel class enumeration for flight bookings
///
/// Represents the different cabin classes available for flights
enum TravelClass {
  /// Economy class seating
  economy,

  /// Business class seating
  business,

  /// First class seating
  firstClass;

  /// Gets the display name for the travel class
  ///
  /// Returns a human-readable string representation
  String get displayName {
    switch (this) {
      case TravelClass.economy:
        return 'Economy';
      case TravelClass.business:
        return 'Business';
      case TravelClass.firstClass:
        return 'First Class';
    }
  }

  /// Gets the short code for the travel class
  ///
  /// Returns a 1-2 character code for display purposes
  String get code {
    switch (this) {
      case TravelClass.economy:
        return 'Y';
      case TravelClass.business:
        return 'J';
      case TravelClass.firstClass:
        return 'F';
    }
  }

  /// Gets the icon for the travel class
  ///
  /// Returns an icon code point representing the class
  int get iconCode {
    switch (this) {
      case TravelClass.economy:
        return 0xe90c; // chair
      case TravelClass.business:
        return 0xe7f1; // airline_seat_recline_normal
      case TravelClass.firstClass:
        return 0xe7f2; // airline_seat_flat
    }
  }
}
