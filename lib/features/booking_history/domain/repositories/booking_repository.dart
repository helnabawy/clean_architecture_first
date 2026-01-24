import 'package:wt_mobile/core/interfaces/base_result.dart';

import '../entities/booking.dart';
import '../entities/booking_retrieval_params.dart';

/// Booking repository interface
///
/// Defines the contract for booking operations
abstract class BookingRepository {
  /// Retrieves booking history based on the provided parameters
  ///
  /// [params] - The booking retrieval parameters
  ///
  /// Returns a [Result] containing a list of bookings or an error
  Future<Result<List<Booking>>> getBookingHistory(BookingRetrievalParams params);
}
