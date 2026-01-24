import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/interfaces/base_use_case.dart';

import '../entities/booking.dart';
import '../entities/booking_retrieval_params.dart';
import '../repositories/booking_repository.dart';

/// Use case for getting booking history
///
/// Encapsulates the business logic for retrieving booking history
class GetBookingHistoryUseCase extends BaseUseCase<List<Booking>, BookingRetrievalParams> {
  final BookingRepository repository;

  GetBookingHistoryUseCase(this.repository);

  /// Executes the get booking history use case
  ///
  /// [params] - The booking retrieval parameters
  ///
  /// Returns a [Result] containing a list of bookings or an error
  @override
  Future<Result<List<Booking>>> call(BookingRetrievalParams params) async {
    return await repository.getBookingHistory(params);
  }
}
