import 'package:wt_mobile/core/interfaces/base_result.dart';

import '../entities/flight_result.dart';
import '../entities/flight_search_params.dart';

/// Flight search repository interface
///
/// Defines the contract for flight search operations
abstract class FlightSearchRepository {
  /// Searches for flights based on the provided parameters
  ///
  /// [params] - The flight search parameters
  ///
  /// Returns a [Result] containing a list of flight results or an error
  Future<Result<List<FlightResult>>> searchFlights(FlightSearchParams params);
}
